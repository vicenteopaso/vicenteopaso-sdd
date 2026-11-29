import fs from "node:fs";
import path from "node:path";

import { expect, type Page, test } from "@playwright/test";
import * as fontkit from "fontkit";

/**
 * Guards the DM Sans subset (app/fonts/dm-sans.ts): the shipped WOFF2 files
 * only contain Latin plus a few symbol blocks. Any character rendered in DM
 * Sans that the files lack silently falls back to Arial, and visual
 * regression tests only cover existing pages and copy, so they can't catch
 * it on new content.
 *
 * This renders every prerendered page (taken from the build's prerender
 * manifest, so new pages are covered automatically) plus the 404 page,
 * collects all text whose computed font is DM Sans, and fails on any
 * character the font files don't contain, naming the page and element.
 */

const repoRoot = process.cwd();
const fontDir = path.join(repoRoot, "app/fonts/dm-sans");

type FontStyle = "normal" | "italic";

function loadCoverage(): Record<FontStyle, Set<number>> {
  const read = (file: string) => {
    const font = fontkit.openSync(path.join(fontDir, file));
    if (!("characterSet" in font)) {
      throw new Error(`${file} is a font collection, expected a single font`);
    }
    return new Set(font.characterSet);
  };
  return {
    normal: read("DMSans-VariableFont_opsz,wght.woff2"),
    italic: read("DMSans-Italic-VariableFont_opsz,wght.woff2"),
  };
}

/** Every HTML page the build prerendered (both locales), plus the 404 page. */
function pagesToCheck(): string[] {
  const manifestPath = path.join(repoRoot, ".next/prerender-manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
    routes: Record<string, { routeType?: string }>;
  };
  const pages = Object.entries(manifest.routes)
    .filter(
      ([route, info]) => info.routeType === "page" && !route.startsWith("/_"),
    )
    .map(([route]) => route)
    .sort();
  return [...pages, "/en/font-coverage-404-check"];
}

type Sample = { text: string; style: FontStyle; where: string };

/** Text nodes whose computed font is DM Sans, with where they render. */
async function collectDmSansText(page: Page): Promise<Sample[]> {
  return page.evaluate(() => {
    const unquote = (family: string) =>
      family.trim().replace(/^["']|["']$/g, "");
    const declared = getComputedStyle(document.documentElement)
      .getPropertyValue("--font-dm-sans")
      .split(",")[0];
    if (!declared) return [];
    const dmFamily = unquote(declared);

    const skip = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"]);
    const samples: {
      text: string;
      style: "normal" | "italic";
      where: string;
    }[] = [];
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement;
      const text = node.textContent ?? "";
      if (!el || skip.has(el.tagName) || !text.trim()) continue;
      const style = getComputedStyle(el);
      if (unquote(style.fontFamily.split(",")[0] ?? "") !== dmFamily) continue;
      const id = el.id ? `#${el.id}` : "";
      const cls = el.classList.length ? `.${[...el.classList].join(".")}` : "";
      samples.push({
        text,
        style: style.fontStyle === "normal" ? "normal" : "italic",
        where: `<${el.tagName.toLowerCase()}${id}${cls}> "${text.trim().slice(0, 60)}"`,
      });
    }
    return samples;
  });
}

function uncoveredCharacters(
  samples: Sample[],
  coverage: Record<FontStyle, Set<number>>,
): Map<string, string[]> {
  const missing = new Map<string, string[]>();
  for (const sample of samples) {
    for (const char of sample.text) {
      const cp = char.codePointAt(0) ?? 0;
      // Whitespace and control characters are never drawn from the font.
      if (cp < 0x20 || /\s/u.test(char)) continue;
      if (coverage[sample.style].has(cp)) continue;
      const key = `"${char}" U+${cp.toString(16).toUpperCase().padStart(4, "0")} (${sample.style})`;
      const where = missing.get(key) ?? [];
      if (!where.includes(sample.where)) where.push(sample.where);
      missing.set(key, where);
    }
  }
  return missing;
}

function report(missing: Map<string, string[]>): string {
  return [...missing]
    .map(
      ([char, where]) =>
        `  ${char}\n${where.map((w) => `      ${w}`).join("\n")}`,
    )
    .join("\n");
}

const coverage = loadCoverage();

test.describe("DM Sans glyph coverage", () => {
  test("detects a character missing from the subset", async ({ page }) => {
    await page.goto("/en", { waitUntil: "load" });
    // Ł and ź are Latin Extended, deliberately left out of the subset.
    await page.evaluate(() => {
      const heading = document.createElement("h2");
      heading.textContent = "Łódź";
      document.body.append(heading);
    });

    const missing = uncoveredCharacters(
      await collectDmSansText(page),
      coverage,
    );

    expect([...missing.keys()]).toEqual([
      '"Ł" U+0141 (normal)',
      '"ź" U+017A (normal)',
    ]);
  });

  for (const route of pagesToCheck()) {
    test(`every DM Sans character on ${route} is in the font files`, async ({
      page,
    }) => {
      await page.goto(route, { waitUntil: "load" });
      const samples = await collectDmSansText(page);
      const missing = uncoveredCharacters(samples, coverage);

      expect(
        missing.size,
        `Text on ${route} renders in DM Sans but uses characters the subset ` +
          `doesn't contain, so they fall back to another font:\n${report(missing)}\n` +
          `Fix: add the code points to the subset range in app/fonts/dm-sans.ts ` +
          `and regenerate the WOFF2 files with the command documented there. ` +
          `If DM Sans has no glyph for it at all, render that text in another font.`,
      ).toBe(0);
    });
  }
});
