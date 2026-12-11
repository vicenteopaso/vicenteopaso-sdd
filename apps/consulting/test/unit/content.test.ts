import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  bookingUrl,
  content,
  dueDiligenceView,
  engagementPages,
  fill,
  formatDate,
  formatPrice,
  landingEngagements,
  parseLocale,
  partnerRateView,
  rateCardGroups,
  rateCardValidUntil,
} from "@/content";
import { dueDiligence } from "@/content/en/due-diligence";
import { home } from "@/content/en/home";
import { rates } from "@/content/en/rates";
import { engagementNames, partnerTerms } from "@/content/en/shared";
import { currencyByTier, pricing, tiers } from "@/content/pricing";
import {
  bookingSchema,
  calComUrlSchema,
  type Pricing,
  pricingSchema,
} from "@/content/schema";
import { booking, site } from "@/content/site";

// ── The design references ───────────────────────────────────────────────

function reference(name: "home" | "rates") {
  const html = readFileSync(
    path.join(
      __dirname,
      `../../../../docs/design-reference/consulting/design-reference-${name}.html`,
    ),
    "utf8",
  );
  return new DOMParser().parseFromString(html, "text/html");
}

const homeRef = reference("home");
const ratesRef = reference("rates");

const squash = (value: string | null | undefined) =>
  (value ?? "").replace(/\s+/g, " ").trim();

/** Everything a reader or a screen reader gets from a reference page. */
function referenceText(doc: Document) {
  const labels = Array.from(doc.querySelectorAll("[aria-label]"), (el) =>
    el.getAttribute("aria-label"),
  );
  return squash([doc.title, doc.body.textContent, ...labels].join(" \u0000 "));
}

/** Every string in a copy object, with its path, skipping URLs and ids. */
function leafStrings(value: unknown, at = ""): [string, string][] {
  if (typeof value === "string") return [[at, value]];
  if (Array.isArray(value)) {
    return value.flatMap((item, i) => leafStrings(item, `${at}[${i}]`));
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, item]) =>
      ["id", "group", "practice", "repoUrl"].includes(key)
        ? []
        : leafStrings(item, at ? `${at}.${key}` : key),
    );
  }
  return [];
}

/** Child elements of a reference table row, as text. */
const cells = (row: Element) =>
  Array.from(row.children, (cell) => squash(cell.textContent));

// ── Word for word (CONT-01, PAGE-01, PAGE-02) ───────────────────────────

describe("English copy", () => {
  it.each([
    ["home", home, homeRef],
    ["rates", rates, ratesRef],
  ] as const)(
    "%s: every string appears in its design reference",
    (_, copy, ref) => {
      const text = referenceText(ref);
      const missing = leafStrings(copy)
        // Share-preview copy (CONSULT-17) is not on the page.
        .filter(([at]) => !/^meta\.(social|card)\./.test(at))
        // Placeholders are checked once filled in, below.
        .filter(([, value]) => !value.includes("{"))
        .filter(([, value]) => !text.includes(squash(value)));
      expect(missing).toEqual([]);
    },
  );

  it("fills the placeholders to the reference wording", () => {
    const partner = partnerRateView("en");
    expect(partner).not.toBeNull();
    expect(partner?.tag).toBe("PARTNER RATE −35%");
    expect(referenceText(homeRef)).toContain(squash(partner?.contactNote));
    expect(partner?.rateCardTerm).toBe(
      "35% off the AX Audit in exchange for an anonymized case study and one reference call.",
    );
    expect(rateCardValidUntil("en")).toBe("30 June 2027");
  });

  it("gives the partner conditions as both references list them", () => {
    const listed = (doc: Document, selector: string) =>
      Array.from(doc.querySelectorAll(`${selector} li`), (li) =>
        squash(li.textContent),
      );
    const conditions = partnerRateView("en")?.conditions;
    expect(conditions).toEqual(listed(homeRef, "#partner-terms"));
    expect(conditions).toEqual(listed(ratesRef, "dd"));
  });

  it("serves each locale its own copy (ES-01)", () => {
    expect(content("es")).not.toBe(content("en"));
    expect(content("es").engagementNames["health-check"]).toBe(
      "Diagnóstico de ingeniería con IA",
    );
  });
});

// ── Prices (CONT-02, CONT-03, CONT-05) ──────────────────────────────────

describe("rate card prices", () => {
  const table = ratesRef.querySelector(
    'section[aria-label="Rate card"] > div > div',
  );
  const rows = Array.from(table?.children ?? []);

  it("match the reference row for row, cell for cell", () => {
    // The reference gives the partner rate a row of its own; the page folds
    // it into its engagement's row (the owner's change, 2026-12-07): the tag
    // before the name, the note after the scope, the struck-out prices in
    // place of the plain ones. Fold the reference the same way.
    const expected: string[][] = [];
    for (const row of rows.slice(1)) {
      if (row.children.length === 0) {
        expected.push([squash(row.textContent)]);
      } else if (row.querySelector("s")) {
        const [tag, , note] = Array.from(
          row.children[0]?.children ?? [],
          (el) => squash(el.textContent),
        );
        const [name = "", ...rest] = expected.pop() ?? [];
        const [effort, ...prices] = cells(row).slice(1);
        expect(rest[0]).toBe(effort);
        expected.push([`${tag} ${name} ${note}`, rest[0] ?? "", ...prices]);
      } else {
        expected.push(cells(row));
      }
    }
    const actual = rateCardGroups("en").flatMap((group) => [
      [group.label],
      ...group.rows.map((row) => [
        row.partner
          ? `${row.partner.tag} ${row.name} ${row.scope} ${row.partner.note}`
          : `${row.name} ${row.scope}`,
        row.effort,
        ...tiers.map((tier) => {
          const partner = row.partner?.prices[tier];
          return partner ? `${partner.was} ${partner.now}` : row.prices[tier];
        }),
      ]),
    ]);
    // The reference has no space between adjacent elements; compare
    // without it.
    const strip = (table: string[][]) =>
      table.map((row) => row.map((cell) => cell.replace(/\s/g, "")));
    expect(strip(actual)).toEqual(strip(expected));
  });

  it("strikes through the original price in the partner row", () => {
    const struck = Array.from(ratesRef.querySelectorAll("s"), (s) =>
      squash(s.textContent),
    );
    const partner = partnerRateView("en");
    expect(tiers.map((tier) => partner?.prices[tier].was)).toEqual(struck);
  });

  it("uses euros for Spain and the EU, dollars for the US", () => {
    expect(currencyByTier).toEqual({ es: "EUR", eu: "EUR", us: "USD" });
    expect(formatPrice({ kind: "fixed", amount: 3900 }, "es", "en")).toBe(
      "€3,900",
    );
    expect(formatPrice({ kind: "fixed", amount: 8000 }, "us", "en")).toBe(
      "$8,000",
    );
    expect(
      formatPrice({ kind: "range", min: 5500, max: 10000 }, "us", "en"),
    ).toBe("$5,500–10,000");
  });

  it("keeps each partner price within 2% of price × (1 − discount)", () => {
    const { partnerRate } = pricing;
    const target = pricing.engagements.find(
      (engagement) => engagement.id === partnerRate.appliesTo,
    );
    for (const tier of tiers) {
      const price = target?.prices[tier];
      expect(price?.kind).toBe("fixed");
      const computed =
        (price?.kind === "fixed" ? price.amount : 0) *
        (1 - partnerRate.discount);
      const drift = Math.abs(partnerRate.prices[tier] - computed) / computed;
      expect(
        drift,
        `${tier}: ${partnerRate.prices[tier]} vs ${computed}`,
      ).toBeLessThanOrEqual(0.02);
    }
  });
});

describe("landing page prices", () => {
  const section = homeRef.querySelector("#services");
  const table = section?.children[1];
  const rows = Array.from(table?.children ?? []);

  it("match the reference: Free, 'from' Spain prices, then 'Rate card'", () => {
    const expected = rows
      .slice(1)
      .filter((row) => row.children.length > 0)
      .map(cells);
    const actual = landingEngagements("en").map((row) => [
      `${row.name}${row.partnerTag ?? ""}`,
      row.duration,
      row.outcome,
      row.price,
    ]);
    expect(actual).toEqual(expected);
  });

  it("shows a 'from' price only for engagements with publicPrice", () => {
    const fromPrices = landingEngagements("en")
      .filter((row) => row.price.startsWith("from "))
      .map((row) => row.id);
    expect(fromPrices).toEqual(
      pricing.engagements
        .filter((engagement) => engagement.publicPrice)
        .map((engagement) => engagement.id),
    );
    expect(fromPrices).toEqual([
      "ax-audit",
      "workshop-half-day",
      "workshop",
      "frontend-architecture-review",
      "design-system-audit",
      "tech-due-diligence",
    ]);
  });

  it("links only the rows whose engagement has its own page (DD-05)", () => {
    for (const locale of ["en", "es"] as const) {
      const linked = landingEngagements(locale).filter((row) => row.href);
      expect(linked.map((row) => [row.id, row.href])).toEqual([
        ["tech-due-diligence", `/${locale}/due-diligence`],
      ]);
    }
    expect(Object.keys(engagementPages)).toEqual(["tech-due-diligence"]);
  });

  it("groups rows as the reference does", () => {
    const groups = rows
      .slice(1)
      .filter((row) => row.children.length === 0)
      .map((row) => squash(row.textContent));
    expect(groups).toEqual([
      home.engagements.groups.startHere,
      home.engagements.groups.then,
    ]);
  });
});

// ── Partner rate switch (CONT-04) ───────────────────────────────────────

describe("partnerRate.enabled = false", () => {
  const off: Pricing = {
    ...pricing,
    partnerRate: { ...pricing.partnerRate, enabled: false },
  };

  it("removes every partner rate element from the data", () => {
    expect(partnerRateView("en", off)).toBeNull();
    expect(
      landingEngagements("en", off).every((row) => row.partnerTag === null),
    ).toBe(true);
    expect(
      rateCardGroups("en", off).flatMap((group) =>
        group.rows.filter((row) => row.partner !== null),
      ),
    ).toEqual([]);
  });

  it("keeps the engagements themselves", () => {
    const ids = (groups: ReturnType<typeof rateCardGroups>) =>
      groups.flatMap((group) => group.rows.map((row) => row.id));
    expect(ids(rateCardGroups("en", off))).toEqual(ids(rateCardGroups("en")));
  });
});

// ── Schema ──────────────────────────────────────────────────────────────

describe("pricing schema", () => {
  const raw = structuredClone(pricing);

  it("accepts today's pricing", () => {
    expect(pricingSchema.parse(raw)).toEqual(pricing);
  });

  it("rejects duplicate ids, an unknown partner target and bad ranges", () => {
    const duplicate = structuredClone(raw);
    duplicate.engagements.push(duplicate.engagements[0]);
    expect(pricingSchema.safeParse(duplicate).success).toBe(false);

    const unknown = structuredClone(raw);
    unknown.partnerRate.appliesTo = "no-such-engagement";
    expect(pricingSchema.safeParse(unknown).success).toBe(false);

    const notFixed = structuredClone(raw);
    notFixed.partnerRate.appliesTo = "fractional-lead";
    expect(pricingSchema.safeParse(notFixed).success).toBe(false);

    const range = structuredClone(raw);
    range.engagements[7].prices.es = { kind: "range", min: 4500, max: 2500 };
    expect(pricingSchema.safeParse(range).success).toBe(false);

    const date = structuredClone(raw);
    date.validUntil = "30 June 2027";
    expect(pricingSchema.safeParse(date).success).toBe(false);
  });
});

describe("copy against pricing.ts", () => {
  const valid = { home, rates, dueDiligence, engagementNames, partnerTerms };

  it("accepts today's English copy", () => {
    expect(parseLocale("en", valid).home.hero.heading.lead).toBe(
      "AI-native engineering, ",
    );
  });

  it("fails when an engagement has no name, or a name has no engagement", () => {
    const { workshop: _dropped, ...missing } = engagementNames;
    expect(() =>
      parseLocale("en", { ...valid, engagementNames: missing }),
    ).toThrow("engagement names must cover exactly");
    expect(() =>
      parseLocale("en", {
        ...valid,
        engagementNames: { ...engagementNames, extra: "Extra" },
      }),
    ).toThrow("engagement names must cover exactly");
  });

  it("fails when a landing row names an unknown engagement", () => {
    const badHome = structuredClone(home);
    badHome.engagements.rows[0].id = "no-such-engagement";
    expect(() => parseLocale("en", { ...valid, home: badHome })).toThrow(
      'landing row "no-such-engagement"',
    );
  });

  it("fails loudly when a view is given pricing without a row's engagement", () => {
    const fewer: Pricing = {
      ...pricing,
      engagements: pricing.engagements.filter(
        (engagement) => engagement.id !== "workshop",
      ),
    };
    expect(() => landingEngagements("en", fewer)).toThrow(
      'Unknown engagement "workshop"',
    );
  });

  it("rejects ids that are not kebab-case", () => {
    for (const id of ["AX-Audit", "ax--audit", "-ax", "ax audit", ""]) {
      const bad = structuredClone(pricing);
      bad.engagements[0].id = id;
      expect(pricingSchema.safeParse(bad).success, id).toBe(false);
    }
  });
});

// ── Booking (BOOK-01, BOOK-06, CONT-07) ─────────────────────────────────

describe("booking", () => {
  it.each([
    ["home", "en", "https://cal.com/vicenteopaso/ai-eng-health-check-en"],
    ["home", "es", "https://cal.com/vicenteopaso/ai-eng-health-check-es"],
    ["rates", "en", "https://cal.com/vicenteopaso/15min"],
    ["rates", "es", "https://cal.com/vicenteopaso/15min"],
    ["dueDiligence", "en", "https://cal.com/vicenteopaso/15min"],
    ["dueDiligence", "es", "https://cal.com/vicenteopaso/15min"],
  ] as const)("%s in %s opens %s", (page, locale, url) => {
    expect(bookingUrl(page, locale)).toBe(url);
  });

  it("offers the fallback email from @opaso/identity", () => {
    expect(booking.fallbackEmail).toBe("vicente@opa.so");
    expect(booking.fallbackEmail).toBe(site.email);
  });

  it.each([
    ["http", "http://cal.com/vicenteopaso/15min"],
    ["another host", "https://calendly.com/vicenteopaso/15min"],
    ["a look-alike host", "https://cal.com.example.com/vicenteopaso/15min"],
    ["no event", "https://cal.com/vicenteopaso"],
    ["not a URL", "cal.com/vicenteopaso/15min"],
    ["empty", ""],
  ])("rejects a booking URL with %s", (_, url) => {
    expect(calComUrlSchema.safeParse(url).success).toBe(false);
  });

  it("fails when a locale's URL is missing", () => {
    const missing = {
      ...booking,
      discovery: { en: booking.discovery.en },
    };
    expect(bookingSchema.safeParse(missing).success).toBe(false);
  });
});

// ── Due diligence page (DD-03) and effort wording ───────────────────────

describe("due diligence view", () => {
  it("shows the engagement's Spain price as 'from', in each language", () => {
    expect(dueDiligenceView("en")).toEqual({
      name: "AI-Era Technical Due Diligence",
      price: "from €2,500",
    });
    expect(dueDiligenceView("es").price).toBe("desde 2500\u00a0€");
  });

  it("fails when the engagement loses its public price", () => {
    const hidden: Pricing = {
      ...pricing,
      engagements: pricing.engagements.map((engagement) =>
        engagement.id === "tech-due-diligence"
          ? { ...engagement, publicPrice: false }
          : engagement,
      ),
    };
    expect(() => dueDiligenceView("en", hidden)).toThrow("publicPrice");
  });

  it("says '1 day', not '1 days', for one day of effort", () => {
    const efforts = (locale: "en" | "es") =>
      Object.fromEntries(
        rateCardGroups(locale)
          .flatMap((group) => group.rows)
          .map((row) => [row.id, row.effort]),
      );
    expect(efforts("en")["workshop-half-day"]).toBe("1 day");
    expect(efforts("en").workshop).toBe("2 days");
    expect(efforts("es")["workshop-half-day"]).toBe("1 día");
  });
});

// ── Helpers ─────────────────────────────────────────────────────────────

describe("fill and formatDate", () => {
  it("throws on a placeholder with no value rather than leaving it blank", () => {
    expect(fill("from {price}", { price: "€1" })).toBe("from €1");
    expect(() => fill("from {price}", {})).toThrow("{price}");
  });

  it("formats ISO dates in the page's language, independent of time zone", () => {
    expect(formatDate("2027-06-30", "en")).toBe("30 June 2027");
    expect(formatDate("2027-06-30", "es")).toBe("30 de junio de 2027");
  });
});
