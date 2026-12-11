import { ogLocale } from "@opaso/i18n";
import { identity, profileUrls } from "@opaso/identity";
import type React from "react";
import { describe, expect, it, vi } from "vitest";

// Satori renders nothing here: the tests check what goes into the card.
const { rendered } = vi.hoisted(() => ({
  rendered: [] as { element: React.ReactElement; init: unknown }[],
}));
vi.mock("next/og", () => ({
  ImageResponse: class {
    constructor(element: React.ReactElement, init: unknown) {
      rendered.push({ element, init });
    }
  },
}));

import DueDiligenceOgImage, {
  generateStaticParams as dueDiligenceOgParams,
} from "@/app/[lang]/due-diligence/opengraph-image";
import HomeOgImage, {
  generateStaticParams as homeOgParams,
} from "@/app/[lang]/opengraph-image";
import RatesOgImage, {
  generateStaticParams as ratesOgParams,
} from "@/app/[lang]/rates/opengraph-image";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { content, landingEngagements } from "@/content";
import { booking } from "@/content/site";
import { professionalServiceJsonLd, serializeJsonLd } from "@/lib/json-ld";
import { llmsTxt } from "@/lib/llms";
import { pageMetadata } from "@/lib/metadata";
import { ogCopy, ogSize } from "@/lib/og-image";

/** Every string rendered in a React element tree. */
function texts(node: unknown): string[] {
  if (typeof node === "string") return [node];
  if (Array.isArray(node)) return node.flatMap(texts);
  if (node && typeof node === "object" && "props" in node) {
    return texts((node as { props: { children?: unknown } }).props.children);
  }
  return [];
}

describe("Open Graph metadata (SEO-01)", () => {
  it.each(["en", "es"] as const)(
    "describes /%s for link previews",
    (locale) => {
      const { meta } = content(locale).home;
      const metadata = pageMetadata("home", locale);
      expect(metadata.openGraph).toMatchObject({
        type: "website",
        siteName: "consulting.opa.so",
        locale: locale === "en" ? "en_US" : "es_ES",
        alternateLocale: [locale === "en" ? "es_ES" : "en_US"],
        url: `/${locale}`,
        title: meta.social.title,
        description: meta.social.description,
      });
      expect(metadata.twitter).toMatchObject({
        card: "summary_large_image",
        title: meta.social.title,
        description: meta.social.description,
      });
    },
  );

  it("gives the due diligence page its own indexed preview (DD-01)", () => {
    const metadata = pageMetadata("dueDiligence", "en");
    expect(metadata.openGraph).toMatchObject({
      url: "/en/due-diligence",
      title: content("en").dueDiligence.meta.social.title,
    });
    expect(metadata.robots).toBeUndefined();
    expect(metadata.alternates).toEqual({
      canonical: "/en/due-diligence",
      languages: {
        en: "/en/due-diligence",
        es: "/es/due-diligence",
        "x-default": "/en/due-diligence",
      },
    });
  });

  it("gives the rate card its own title in previews", () => {
    expect(pageMetadata("rates", "es").openGraph).toMatchObject({
      url: "/es/rates",
      title: content("es").rates.meta.social.title,
    });
  });

  it("uses opa.so's og:locale values (CONSULT-17)", () => {
    expect(ogLocale).toEqual({ en: "en_US", es: "es_ES" });
  });

  it.each(["en", "es"] as const)(
    "/%s: the preview text adds to the image instead of repeating it (CONSULT-17)",
    (locale) => {
      for (const page of ["home", "rates", "dueDiligence"] as const) {
        const { meta, hero } = content(locale)[page];
        const card = ogCopy(page, locale);
        expect(meta.social.title).not.toBe(meta.title);
        expect(meta.social.description).not.toBe(hero.intro);
        for (const line of [card.lead, card.accent, card.offer]) {
          expect(meta.social.description).not.toContain(line);
        }
      }
    },
  );
});

describe("Open Graph images (SEO-01)", () => {
  it("prerenders one image per locale", () => {
    for (const params of [homeOgParams, ratesOgParams, dueDiligenceOgParams]) {
      expect(params()).toEqual([{ lang: "en" }, { lang: "es" }]);
    }
  });

  it.each([
    ["home", HomeOgImage],
    ["rates", RatesOgImage],
    ["dueDiligence", DueDiligenceOgImage],
  ] as const)("renders the %s card in each locale", async (page, Image) => {
    for (const locale of ["en", "es"] as const) {
      rendered.length = 0;
      await Image({ params: Promise.resolve({ lang: locale }) });
      const [{ element, init }] = rendered;
      const card = ogCopy(page, locale);
      const lines = texts(element);
      expect(lines).toEqual(
        expect.arrayContaining([
          card.lead,
          card.accent,
          card.offer,
          `${card.cta} →`,
        ]),
      );
      // Less copy than the hero: no intro paragraph (CONSULT-17).
      expect(lines).not.toContain(content(locale)[page].hero.intro);
      expect(init).toMatchObject({ ...ogSize });
    }
  });

  it("takes the headline without the trailing space, and labels the rate card", () => {
    expect(ogCopy("rates", "en")).toEqual({
      label: "RATE CARD 2027",
      lead: "Fixed scope.",
      accent: "Fixed price.",
      offer: content("en").rates.meta.card.offer,
      cta: "Free AI Engineering Health Check",
    });
    expect(ogCopy("dueDiligence", "en")).toMatchObject({
      label: "FOR INVESTORS",
      accent: "asset or liability?",
      cta: "Book a 15-minute call",
    });
    expect(ogCopy("home", "es")).toMatchObject({
      label: null,
      lead: "Ingeniería nativa de IA,",
      cta: "Diagnóstico gratuito de ingeniería con IA",
    });
  });
});

describe("JSON-LD (SEO-02)", () => {
  it("describes the practice and its founder", () => {
    expect(professionalServiceJsonLd("es")).toMatchObject({
      "@type": "ProfessionalService",
      url: "https://consulting.opa.so/es",
      description: content("es").home.meta.description,
      founder: {
        "@type": "Person",
        name: identity.name,
        url: "https://opa.so",
      },
      availableLanguage: ["en", "es"],
      sameAs: ["https://opa.so", ...profileUrls],
    });
    expect(
      professionalServiceJsonLd("en").areaServed.map((area) => area.name),
    ).toEqual(["Spain", "European Union", "United Kingdom", "United States"]);
  });

  it("escapes < so the payload cannot close its script element", () => {
    expect(serializeJsonLd({ x: "</script>" })).toBe('{"x":"\\u003c/script>"}');
  });
});

describe("sitemap.xml and robots.txt (ROUTE-05, ADR-0008)", () => {
  it("lists /en, /es and the due diligence pages, each with both alternates, and not the rate card", () => {
    const entries = sitemap();
    const site = "https://consulting.opa.so";
    expect(entries.map((entry) => entry.url)).toEqual([
      `${site}/en`,
      `${site}/es`,
      `${site}/en/due-diligence`,
      `${site}/es/due-diligence`,
    ]);
    for (const entry of entries) {
      const path = entry.url.replace(/^.*\/(?:en|es)/, "");
      expect(entry.alternates?.languages).toEqual({
        en: `${site}/en${path}`,
        es: `${site}/es${path}`,
      });
    }
    expect(JSON.stringify(entries)).not.toContain("/rates");
  });

  it("allows everything, so crawlers can read the rate card's noindex", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: "https://consulting.opa.so/sitemap.xml",
    });
  });
});

describe("llms.txt (ROUTE-05)", () => {
  const text = llmsTxt();

  it("lists every landing engagement with its public price", () => {
    for (const row of landingEngagements("en")) {
      expect(text).toContain(`- ${row.name} (${row.duration}, ${row.price})`);
    }
  });

  it("gives the booking link and the shared email", () => {
    expect(text).toContain(booking.healthCheck.en);
    expect(text).toContain(`Email: ${identity.email}`);
  });

  it("lists the MCP server and its tools (MCP-05)", () => {
    expect(text).toContain("https://consulting.opa.so/mcp");
    for (const tool of ["list_practices", "get_booking_link"]) {
      expect(text).toContain(tool);
    }
  });

  it("never points at the rate card (ROUTE-04)", () => {
    expect(text).not.toMatch(/\/rates\b/);
  });
});
