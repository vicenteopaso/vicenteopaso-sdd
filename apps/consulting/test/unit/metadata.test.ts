import { describe, expect, it } from "vitest";

import { content } from "@/content";
import { pageMetadata } from "@/lib/metadata";

describe("pageMetadata", () => {
  it.each(["home", "rates", "dueDiligence"] as const)(
    "takes the %s title and description from the content model",
    (page) => {
      const metadata = pageMetadata(page, "en");
      expect(metadata.title).toBe(content("en")[page].meta.title);
      expect(metadata.description).toBe(content("en")[page].meta.description);
    },
  );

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
