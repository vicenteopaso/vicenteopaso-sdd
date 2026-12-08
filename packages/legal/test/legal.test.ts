import fs from "fs";
import os from "os";
import path from "path";
import { afterEach, describe, expect, it } from "vitest";

import {
  isLegalSlug,
  LEGAL_SLUGS,
  legalContentDir,
  loadLegalPage,
} from "../src/index";

const packageContent = path.join(import.meta.dirname, "..", "content");
const tempDirs: string[] = [];

function tempContent(locale: string, slug: string, source: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "legal-"));
  tempDirs.push(dir);
  fs.mkdirSync(path.join(dir, locale));
  fs.writeFileSync(path.join(dir, locale, `${slug}.md`), source);
  return dir;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("legal pages", () => {
  it.each(
    LEGAL_SLUGS.flatMap((slug) => [
      ["en", slug] as const,
      ["es", slug] as const,
    ]),
  )("%s/%s loads with a title, description and body", (locale, slug) => {
    const { data, content } = loadLegalPage(locale, slug, packageContent);
    expect(data.slug).toBe(slug);
    expect(data.title).toBeTruthy();
    expect(data.description).toBeTruthy();
    expect(content.length).toBeGreaterThan(200);
  });

  it.each(LEGAL_SLUGS)(
    "%s links only to pages both sites serve, or to absolute URLs",
    (slug) => {
      for (const locale of ["en", "es"] as const) {
        const { content } = loadLegalPage(locale, slug, packageContent);
        const rootRelative = [...content.matchAll(/\]\((\/[^)]*)\)/g)].map(
          (match) => match[1],
        );
        for (const href of rootRelative) {
          const target = href.split(/[?#]/)[0]?.split("/")[2] ?? "";
          expect(isLegalSlug(target), href).toBe(true);
        }
      }
    },
  );

  it("recognises only the legal slugs", () => {
    expect(isLegalSlug("cookie-policy")).toBe(true);
    expect(isLegalSlug("tech-stack")).toBe(false);
  });

  it("looks in the app's node_modules by default", () => {
    expect(legalContentDir("/app")).toBe(
      path.join("/app", "node_modules", "@opaso", "legal", "content"),
    );
    expect(legalContentDir()).toBe(
      path.join(process.cwd(), "node_modules", "@opaso", "legal", "content"),
    );
  });

  it("names the relative path when a file is missing", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "legal-"));
    tempDirs.push(dir);
    expect(() => loadLegalPage("en", "cookie-policy", dir)).toThrow(
      "Failed to read legal page content/en/cookie-policy.md",
    );
  });

  it("rejects frontmatter without a title", () => {
    const dir = tempContent(
      "en",
      "cookie-policy",
      "---\nname: X\nslug: cookie-policy\n---\nBody",
    );
    expect(() => loadLegalPage("en", "cookie-policy", dir)).toThrow(
      /Invalid frontmatter in content\/en\/cookie-policy\.md: title/,
    );
  });

  it("names the root when the frontmatter is not an object", () => {
    const dir = tempContent("en", "cookie-policy", "---\n- a\n---\nBody");
    expect(() => loadLegalPage("en", "cookie-policy", dir)).toThrow(/\(root\)/);
  });

  it("rejects a slug that does not match the file", () => {
    const dir = tempContent(
      "en",
      "cookie-policy",
      "---\nname: X\ntitle: X\ndescription: X\nslug: privacy-policy\n---\nBody",
    );
    expect(() => loadLegalPage("en", "cookie-policy", dir)).toThrow(
      /does not match/,
    );
  });
});
