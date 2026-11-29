import fs from "node:fs";
import path from "node:path";

import { expect, type Page, test } from "@playwright/test";
import * as fontkit from "fontkit";

/**
 * Guards every web font's glyph coverage. The fonts are subsets: DM Sans is
 * subset to Latin plus a few symbol blocks (app/fonts/dm-sans.ts), and the
 * next/font/google families ship the subsets chosen in app/[lang]/layout.tsx.
 * A character a font file lacks silently falls back to another font, and
 * visual regression tests only cover existing pages and copy, so they can't
 * catch it on new content.
 *
 * This renders every prerendered page (taken from the build's prerender
 * manifest, so new pages are covered automatically) plus the 404 page. It
 * reads the page's own @font-face rules, fetches each font file, and checks
 * every character drawn in a web font (text nodes and ::before / ::after
 * content) against the glyphs that file actually contains, within its
 * unicode-range. A failure names the font, the page and the element.
 */

const repoRoot = process.cwd();

type FontStyle = "normal" | "italic";

type Face = {
  family: string;
  style: FontStyle;
  url: string;
  unicodeRange: string;
};

type Sample = { text: string; family: string; style: FontStyle; where: string };

type Snapshot = { faces: Face[]; samples: Sample[] };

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

/** The page's @font-face rules, and all text drawn in a declared web font. */
async function snapshot(page: Page): Promise<Snapshot> {
  return page.evaluate(() => {
    type Style = "normal" | "italic";
    const unquote = (family: string) =>
      family.trim().replace(/^["']|["']$/g, "");
    const firstFamily = (list: string) => unquote(list.split(",")[0] ?? "");
    const styleOf = (value: string): Style =>
      value === "normal" ? "normal" : "italic";

    const faces: {
      family: string;
      style: Style;
      url: string;
      unicodeRange: string;
    }[] = [];
    const visit = (rules: CSSRuleList, base: string) => {
      for (const rule of Array.from(rules)) {
        if (rule instanceof CSSFontFaceRule) {
          const src = rule.style.getPropertyValue("src");
          const match = /url\(\s*["']?([^"')]+)["']?\s*\)/.exec(src);
          if (!match?.[1]) continue; // local() only, e.g. metric fallbacks
          faces.push({
            family: unquote(rule.style.getPropertyValue("font-family")),
            style: styleOf(
              rule.style.getPropertyValue("font-style") || "normal",
            ),
            url: new URL(match[1], base).href,
            unicodeRange: rule.style.getPropertyValue("unicode-range"),
          });
        } else if ("cssRules" in rule) {
          visit((rule as CSSGroupingRule).cssRules, base);
        }
      }
    };
    for (const sheet of Array.from(document.styleSheets)) {
      visit(sheet.cssRules, sheet.href ?? location.href);
    }
    const webFamilies = new Set(faces.map((face) => face.family));

    const describe = (el: Element, text: string) => {
      const id = el.id ? `#${el.id}` : "";
      const cls = el.classList.length ? `.${[...el.classList].join(".")}` : "";
      return `<${el.tagName.toLowerCase()}${id}${cls}> "${text.trim().slice(0, 60)}"`;
    };

    const samples: {
      text: string;
      family: string;
      style: Style;
      where: string;
    }[] = [];
    const skip = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"]);
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement;
      const text = node.textContent ?? "";
      if (!el || skip.has(el.tagName) || !text.trim()) continue;
      const style = getComputedStyle(el);
      const family = firstFamily(style.fontFamily);
      if (!webFamilies.has(family)) continue;
      samples.push({
        text,
        family,
        style: styleOf(style.fontStyle),
        where: describe(el, text),
      });
    }

    // Generated content (bullets, separators, icons) is copy too.
    for (const el of Array.from(document.body.querySelectorAll("*"))) {
      for (const pseudo of ["::before", "::after"] as const) {
        const style = getComputedStyle(el, pseudo);
        const match = /^"(.*)"$/s.exec(style.content);
        const text = match?.[1] ?? "";
        if (!text.trim()) continue;
        const family = firstFamily(style.fontFamily);
        if (!webFamilies.has(family)) continue;
        samples.push({
          text,
          family,
          style: styleOf(style.fontStyle),
          where: `${describe(el, "")}${pseudo} "${text}"`,
        });
      }
    }
    return { faces, samples };
  });
}

function parseUnicodeRange(value: string): Array<[number, number]> {
  if (!value.trim()) return [[0, 0x10ffff]];
  return value.split(",").map((part) => {
    const [start = "0", end] = part.trim().replace(/^U\+/i, "").split("-");
    if (start.includes("?")) {
      return [
        parseInt(start.replace(/\?/g, "0"), 16),
        parseInt(start.replace(/\?/g, "F"), 16),
      ];
    }
    return [parseInt(start, 16), parseInt(end ?? start, 16)];
  });
}

// Font files are content-hashed, so one fetch per URL serves every page.
const glyphCache = new Map<string, Set<number>>();

async function glyphsOf(page: Page, url: string): Promise<Set<number>> {
  const cached = glyphCache.get(url);
  if (cached) return cached;
  const response = await page.request.get(url);
  expect(response.ok(), `font ${url} should load`).toBe(true);
  const font = fontkit.create(Buffer.from(await response.body()));
  if (!("characterSet" in font)) {
    throw new Error(`${url} is a font collection, expected a single font`);
  }
  const glyphs = new Set(font.characterSet);
  glyphCache.set(url, glyphs);
  return glyphs;
}

/** Code points each family/style can draw: in a face's file and its unicode-range. */
async function coverageOf(
  page: Page,
  faces: Face[],
): Promise<Map<string, Set<number>>> {
  const coverage = new Map<string, Set<number>>();
  for (const face of faces) {
    const key = `${face.family}|${face.style}`;
    const covered = coverage.get(key) ?? new Set<number>();
    const ranges = parseUnicodeRange(face.unicodeRange);
    for (const cp of await glyphsOf(page, face.url)) {
      if (ranges.some(([lo, hi]) => cp >= lo && cp <= hi)) covered.add(cp);
    }
    coverage.set(key, covered);
  }
  return coverage;
}

/**
 * Symbols that already render in the system fallback font on purpose: UI
 * glyphs the web fonts' subsets don't carry, and that look as designed in the
 * system font (they are part of the visual-regression baselines). Keyed by
 * the @font-face family name. Adding a character here accepts its fallback;
 * any character not listed still fails the test.
 */
const ACCEPTED_FALLBACKS: Record<string, { chars: string; reason: string }> = {
  "JetBrains Mono": {
    chars: "●☼☾◈↗→❤✉❝",
    reason:
      "UI glyphs in mono labels and buttons: live-status dot, theme toggle " +
      "sun/moon, section markers, link/submit arrows, footer heart, mail " +
      "and quote icons",
  },
  Inter: {
    chars: "≥→●",
    reason: "symbols in body copy (thresholds, flows, status dot)",
  },
};

function uncoveredCharacters(
  samples: Sample[],
  coverage: Map<string, Set<number>>,
): Map<string, string[]> {
  const missing = new Map<string, string[]>();
  for (const sample of samples) {
    // An italic run with no italic face is drawn from the upright face.
    const covered =
      coverage.get(`${sample.family}|${sample.style}`) ??
      coverage.get(`${sample.family}|normal`);
    if (!covered) continue;
    for (const char of sample.text) {
      const cp = char.codePointAt(0) ?? 0;
      // Whitespace, controls and variation selectors are never drawn from the font.
      if (cp < 0x20 || /\s/u.test(char) || (cp >= 0xfe00 && cp <= 0xfe0f)) {
        continue;
      }
      if (covered.has(cp)) continue;
      if (ACCEPTED_FALLBACKS[sample.family]?.chars.includes(char)) continue;
      const key = `"${char}" U+${cp.toString(16).toUpperCase().padStart(4, "0")} in ${sample.family} (${sample.style})`;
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

async function findMissing(page: Page): Promise<Map<string, string[]>> {
  const { faces, samples } = await snapshot(page);
  return uncoveredCharacters(samples, await coverageOf(page, faces));
}

test.describe("web font glyph coverage", () => {
  test("detects a character missing from a font subset", async ({ page }) => {
    await page.goto("/en", { waitUntil: "load" });
    // Ł and ź are Latin Extended, deliberately left out of the DM Sans
    // subset (h2). Inter (p) has them: next/font/google declares every
    // Google subset (only the preload is Latin), but no face has ⇒.
    await page.evaluate(() => {
      const heading = document.createElement("h2");
      heading.textContent = "Łódź";
      const paragraph = document.createElement("p");
      // ≥ is an accepted Inter fallback; ⇒ is not.
      paragraph.textContent = "Łódź ≥ ⇒";
      document.body.append(heading, paragraph);
    });

    const missing = [...(await findMissing(page)).keys()];

    expect(missing.some((m) => m.startsWith('"Ł" U+0141 in dmSans'))).toBe(
      true,
    );
    expect(missing.some((m) => m.startsWith('"⇒" U+21D2 in Inter'))).toBe(true);
    expect(missing.some((m) => m.startsWith('"≥"'))).toBe(false);
  });

  for (const route of pagesToCheck()) {
    test(`every web-font character on ${route} is in its font files`, async ({
      page,
    }) => {
      await page.goto(route, { waitUntil: "load" });
      const missing = await findMissing(page);

      expect(
        missing.size,
        `Text on ${route} uses characters its web font doesn't contain, so ` +
          `they fall back to another font:\n${report(missing)}\n` +
          `Fix: for DM Sans, add the code points to the subset range in ` +
          `app/fonts/dm-sans.ts and regenerate the WOFF2 files with the ` +
          `command documented there. For next/font/google fonts, add the ` +
          `Google subset that contains them in app/[lang]/layout.tsx. If the ` +
          `font has no glyph for it at all, render that text in another font, ` +
          `or (for a deliberate UI symbol) add it to ACCEPTED_FALLBACKS ` +
          `in this file with a reason.`,
      ).toBe(0);
    });
  }
});
