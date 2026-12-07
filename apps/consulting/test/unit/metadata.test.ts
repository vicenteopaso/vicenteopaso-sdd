import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { placeholder } from "@/content/placeholder";
import { pageMetadata } from "@/lib/metadata";

const reference = (name: string) =>
  readFileSync(
    path.join(
      __dirname,
      `../../../../docs/design-reference/consulting/design-reference-${name}.html`,
    ),
    "utf8",
  );

/** Visible text of the reference's first <h1> and of its <title>. */
function referenceCopy(name: string) {
  const html = reference(name);
  const doc = new DOMParser().parseFromString(html, "text/html");
  return {
    h1: doc.querySelector("h1")?.textContent ?? "",
    title: doc.querySelector("title")?.textContent ?? "",
    paragraphs: Array.from(doc.querySelectorAll("p"), (p) => p.textContent),
  };
}

describe("placeholder copy", () => {
  it.each([
    ["home", "home"],
    ["rates", "rates"],
  ] as const)("matches the %s design reference word for word", (page, ref) => {
    const copy = referenceCopy(ref);
    const { heading, title, description } = placeholder[page];
    expect(`${heading.lead}${heading.accent}`).toBe(copy.h1);
    expect(title).toBe(copy.title);
    expect(copy.paragraphs).toContain(description);
  });
});

describe("pageMetadata", () => {
  it("gives the landing page canonical and hreflang alternates (ROUTE-03)", () => {
    const metadata = pageMetadata("home", "es");
    expect(String(metadata.metadataBase)).toBe("https://consulting.opa.so/");
    expect(metadata.alternates).toEqual({
      canonical: "/es",
      languages: { en: "/en", es: "/es", "x-default": "/en" },
    });
    expect(metadata.robots).toBeUndefined();
  });

  it("marks the rate card noindex, nofollow, with no alternates (ROUTE-04)", () => {
    const metadata = pageMetadata("rates", "en");
    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(metadata.alternates).toBeUndefined();
    expect(metadata.title).toBe("Vicente Opaso — Rate Card");
  });
});
