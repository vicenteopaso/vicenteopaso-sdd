import {
  defaultLocale,
  detectLocale,
  isValidLocale,
  localeFromPath,
  locales,
  localizedAlternates,
  localizedPath,
  parseAcceptLanguage,
  routeLocale,
} from "../src";

describe("locales", () => {
  it("supports English and Spanish, English by default", () => {
    expect(locales).toEqual(["en", "es"]);
    expect(defaultLocale).toBe("en");
  });

  it.each([
    ["en", true],
    ["es", true],
    ["fr", false],
    ["EN", false],
    [undefined, false],
    [null, false],
  ])("isValidLocale(%s) is %s", (value, expected) => {
    expect(isValidLocale(value)).toBe(expected);
  });

  it.each([
    ["/es/cv", "es"],
    ["/en", "en"],
    ["/fr/cv", null],
    ["/", null],
    [null, null],
    [undefined, null],
  ])("localeFromPath(%s) is %s", (path, expected) => {
    expect(localeFromPath(path)).toBe(expected);
  });
});

describe("parseAcceptLanguage", () => {
  it("orders by quality, highest first, keeping header order on ties", () => {
    expect(parseAcceptLanguage("en;q=0.5,es-MX,fr;q=0.9,de")).toEqual([
      "es",
      "de",
      "fr",
      "en",
    ]);
  });

  it("sorts entries with an unreadable quality last", () => {
    expect(parseAcceptLanguage("es;q=abc,en;q=0.1")).toEqual(["en", "es"]);
  });

  it("returns one empty code for a missing or empty header", () => {
    expect(parseAcceptLanguage(undefined)).toEqual([""]);
    expect(parseAcceptLanguage(null)).toEqual([""]);
    expect(parseAcceptLanguage("")).toEqual([""]);
  });
});

describe("detectLocale", () => {
  it("prefers the first valid stored preference", () => {
    expect(detectLocale({ stored: ["es", "en"], acceptLanguage: "en" })).toBe(
      "es",
    );
    expect(
      detectLocale({ stored: [undefined, "es"], acceptLanguage: "en" }),
    ).toBe("es");
  });

  it("skips invalid stored values and falls back to Accept-Language", () => {
    expect(detectLocale({ stored: ["fr", null], acceptLanguage: "es" })).toBe(
      "es",
    );
  });

  it("uses the highest-quality supported browser language", () => {
    expect(detectLocale({ acceptLanguage: "fr,es;q=0.8,en;q=0.5" })).toBe("es");
  });

  it("falls back to English", () => {
    expect(detectLocale({ acceptLanguage: "fr,de" })).toBe("en");
    expect(detectLocale({})).toBe("en");
  });
});

describe("routeLocale", () => {
  const never = () => {
    throw new Error("preferred() must not run for localized paths");
  };

  it.each([
    ["/en", "en"],
    ["/es", "es"],
    ["/es/cv", "es"],
    ["/en/rates", "en"],
  ])("keeps %s (%s)", (path, locale) => {
    expect(routeLocale(path, never)).toEqual({ kind: "localized", locale });
  });

  it.each([
    ["/", "/es"],
    ["/cv", "/es/cv"],
    ["/english", "/es/english"],
    ["/esx/cv", "/es/esx/cv"],
  ])("redirects %s to %s", (path, target) => {
    expect(routeLocale(path, () => "es")).toEqual({
      kind: "redirect",
      pathname: target,
    });
  });
});

describe("hreflang helpers", () => {
  it("prefixes paths with the locale", () => {
    expect(localizedPath("es", "/cv")).toBe("/es/cv");
    expect(localizedPath("en")).toBe("/en");
  });

  it("lists every locale plus x-default (English)", () => {
    expect(localizedAlternates("es", "/cv")).toEqual({
      canonical: "/es/cv",
      languages: { en: "/en/cv", es: "/es/cv", "x-default": "/en/cv" },
    });
    expect(localizedAlternates("en")).toEqual({
      canonical: "/en",
      languages: { en: "/en", es: "/es", "x-default": "/en" },
    });
  });
});
