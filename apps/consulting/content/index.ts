import { type Locale, localizedPath } from "@opaso/i18n";

import { dueDiligence as enDueDiligence } from "./en/due-diligence";
import { home as enHome } from "./en/home";
import { rates as enRates } from "./en/rates";
import {
  engagementNames as enEngagementNames,
  partnerTerms as enPartnerTerms,
} from "./en/shared";
import { dueDiligence as esDueDiligence } from "./es/due-diligence";
import { home as esHome } from "./es/home";
import { rates as esRates } from "./es/rates";
import {
  engagementNames as esEngagementNames,
  partnerTerms as esPartnerTerms,
} from "./es/shared";
import { currencyByTier, pricing as sitePricing, tiers } from "./pricing";
import {
  type DueDiligenceContent,
  dueDiligenceSchema,
  type Effort,
  type Engagement,
  engagementNamesSchema,
  type HomeContent,
  homeSchema,
  partnerTermsSchema,
  type Price,
  type Pricing,
  type RatesContent,
  ratesSchema,
  type Tier,
} from "./schema";
import { booking } from "./site";

/**
 * The content model (CONT-01, ADR-0010): copy per locale, validated with
 * zod on import, and the views the pages render. Components read these
 * views and never format a price, date or booking URL themselves.
 */

interface LocaleContent {
  home: HomeContent;
  rates: RatesContent;
  dueDiligence: DueDiligenceContent;
  engagementNames: Record<string, string>;
  partnerTerms: string[];
}

/** Every id in `ids` must have an entry in `record`, and nothing else. */
function assertCovers(what: string, record: object, ids: string[]) {
  const keys = Object.keys(record).sort();
  const expected = [...ids].sort();
  if (keys.join() !== expected.join()) {
    throw new Error(
      `${what} must cover exactly the engagements in pricing.ts: ${expected.join(", ")} (has ${keys.join(", ")})`,
    );
  }
}

/** Validate one locale's copy and check it against pricing.ts. */
export function parseLocale(
  lang: Locale,
  raw: {
    home: unknown;
    rates: unknown;
    dueDiligence: unknown;
    engagementNames: unknown;
    partnerTerms: unknown;
  },
): LocaleContent {
  const content = {
    home: homeSchema.parse(raw.home),
    rates: ratesSchema.parse(raw.rates),
    dueDiligence: dueDiligenceSchema.parse(raw.dueDiligence),
    engagementNames: engagementNamesSchema.parse(raw.engagementNames),
    partnerTerms: partnerTermsSchema.parse(raw.partnerTerms),
  };
  const ids = sitePricing.engagements.map((engagement) => engagement.id);
  assertCovers(`${lang} engagement names`, content.engagementNames, ids);
  assertCovers(`${lang} rate card scope lines`, content.rates.table.scope, ids);
  for (const row of content.home.engagements.rows) {
    if (!ids.includes(row.id)) {
      throw new Error(`${lang} landing row "${row.id}" is not in pricing.ts`);
    }
  }
  return content;
}

const en = parseLocale("en", {
  home: enHome,
  rates: enRates,
  dueDiligence: enDueDiligence,
  engagementNames: enEngagementNames,
  partnerTerms: enPartnerTerms,
});

const es = parseLocale("es", {
  home: esHome,
  rates: esRates,
  dueDiligence: esDueDiligence,
  engagementNames: esEngagementNames,
  partnerTerms: esPartnerTerms,
});

const byLocale: Record<Locale, LocaleContent> = { en, es };

/** Copy for a locale (ES-01). */
export function content(locale: Locale): LocaleContent {
  return byLocale[locale];
}

// ── Formatting ──────────────────────────────────────────────────────────

/** Number and currency formats per UI locale. */
const numberLocale: Record<Locale, string> = { en: "en-US", es: "es-ES" };
const dateLocale: Record<Locale, string> = { en: "en-GB", es: "es-ES" };

/** Replace {name} placeholders. A missing value is an error, not a blank. */
export function fill(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = values[key];
    if (value === undefined) throw new Error(`No value for {${key}}`);
    return value;
  });
}

function money(amount: number, tier: Tier, locale: Locale) {
  return new Intl.NumberFormat(numberLocale[locale], {
    style: "currency",
    currency: currencyByTier[tier],
    maximumFractionDigits: 0,
  }).format(amount);
}

function plain(amount: number, locale: Locale) {
  return new Intl.NumberFormat(numberLocale[locale]).format(amount);
}

/** "€3,900", "€2,500–4,500", or the locale's word for free. */
export function formatPrice(price: Price, tier: Tier, locale: Locale): string {
  switch (price.kind) {
    case "free":
      return content(locale).rates.table.free;
    case "fixed":
      return money(price.amount, tier, locale);
    case "range":
      return `${money(price.min, tier, locale)}–${plain(price.max, locale)}`;
  }
}

/** "30 June 2027" */
export function formatDate(isoDate: string, locale: Locale): string {
  return new Intl.DateTimeFormat(dateLocale[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

/** "35%" */
function formatDiscount(discount: number, locale: Locale): string {
  return new Intl.NumberFormat(numberLocale[locale], {
    style: "percent",
  }).format(discount);
}

function formatEffort(effort: Effort, locale: Locale): string {
  const labels = content(locale).rates.table.effort;
  switch (effort.kind) {
    case "none":
      return labels.none;
    case "days":
      return effort.days === 1
        ? labels.oneDay
        : fill(labels.days, { days: String(effort.days) });
    case "perDay":
      return labels.perDay;
    case "perMonth":
      return labels.perMonth;
  }
}

// ── Views ───────────────────────────────────────────────────────────────

function engagementById(data: Pricing, id: string): Engagement {
  const engagement = data.engagements.find((item) => item.id === id);
  if (!engagement) throw new Error(`Unknown engagement "${id}"`);
  return engagement;
}

/**
 * The partner rate's copy, or null when it is switched off (CONT-04), so
 * no page can show a part of it by accident.
 */
export function partnerRateView(locale: Locale, data: Pricing = sitePricing) {
  const { partnerRate } = data;
  if (!partnerRate.enabled) return null;
  const copy = content(locale);
  const discount = formatDiscount(partnerRate.discount, locale);
  const endsOn = formatDate(partnerRate.endsOn, locale);
  return {
    appliesTo: partnerRate.appliesTo,
    discount,
    tag: fill(copy.home.engagements.partnerTag, { discount }),
    contactNote: fill(copy.home.contact.partnerNote.body, { discount }),
    rateCardTerm: fill(copy.rates.terms.partnerRate.detail, { discount }),
    conditions: copy.partnerTerms.map((term) => fill(term, { endsOn })),
    prices: Object.fromEntries(
      tiers.map((tier) => {
        const original = engagementById(data, partnerRate.appliesTo).prices[
          tier
        ];
        return [
          tier,
          {
            was: formatPrice(original, tier, locale),
            now: money(partnerRate.prices[tier], tier, locale),
          },
        ];
      }),
    ) as Record<Tier, { was: string; now: string }>,
  };
}

/**
 * Engagements with a page of their own, by id, as a path after the locale.
 * Their landing row links its name there (DD-05); no other row links.
 */
export const engagementPages: Readonly<Record<string, string>> = {
  "tech-due-diligence": "/due-diligence",
};

/**
 * Landing page engagement rows (CONT-03): "Free", "from <Spain price>" for
 * engagements with publicPrice, "Rate card" for the rest.
 */
export function landingEngagements(
  locale: Locale,
  data: Pricing = sitePricing,
) {
  const copy = content(locale);
  const partner = partnerRateView(locale, data);
  return copy.home.engagements.rows.map((row) => {
    const engagement = engagementById(data, row.id);
    const spain = engagement.prices.es;
    let price: string;
    if (spain.kind === "free") {
      price = copy.home.engagements.free;
    } else if (engagement.publicPrice) {
      price = fill(copy.home.engagements.fromPrice, {
        price: formatPrice(spain, "es", locale),
      });
    } else {
      price = copy.home.engagements.rateCard;
    }
    return {
      id: row.id,
      group: row.group,
      name: copy.engagementNames[row.id],
      duration: row.duration,
      outcome: row.outcome,
      price,
      href:
        row.id in engagementPages
          ? localizedPath(locale, engagementPages[row.id])
          : null,
      partnerTag: partner?.appliesTo === row.id ? partner.tag : null,
    };
  });
}

const practiceOrder = ["A", "B", "C", "adhoc"] as const;

/**
 * Rate card table, grouped by practice in the order of pricing.ts. The
 * engagement the partner rate applies to carries it in the same row
 * (`partner`), only when enabled; every other row has `partner: null`.
 */
export function rateCardGroups(locale: Locale, data: Pricing = sitePricing) {
  const copy = content(locale);
  const partner = partnerRateView(locale, data);
  return practiceOrder.map((practice) => ({
    practice,
    label: copy.rates.table.groups[practice],
    rows: data.engagements
      .filter((engagement) => engagement.practice === practice)
      .map((engagement) => ({
        id: engagement.id,
        name: copy.engagementNames[engagement.id],
        scope: copy.rates.table.scope[engagement.id],
        effort: formatEffort(engagement.effort, locale),
        prices: Object.fromEntries(
          tiers.map((tier) => [
            tier,
            formatPrice(engagement.prices[tier], tier, locale),
          ]),
        ) as Record<Tier, string>,
        partner:
          partner?.appliesTo === engagement.id
            ? {
                tag: fill(copy.rates.table.partnerRow.tag, {
                  discount: partner.discount,
                }),
                note: copy.rates.table.partnerRow.note,
                prices: partner.prices,
              }
            : null,
      })),
  }));
}

/** "30 June 2027": the rate card's validity. */
export function rateCardValidUntil(
  locale: Locale,
  data: Pricing = sitePricing,
) {
  return formatDate(data.validUntil, locale);
}

/**
 * The due diligence page's price (DD-03): the engagement's Spain price as
 * "from", like the landing page. The engagement must keep a public price.
 */
export function dueDiligenceView(locale: Locale, data: Pricing = sitePricing) {
  const engagement = engagementById(data, "tech-due-diligence");
  if (!engagement.publicPrice) {
    throw new Error('"tech-due-diligence" must have publicPrice: true (DD-03)');
  }
  return {
    name: content(locale).engagementNames[engagement.id],
    price: fill(content(locale).dueDiligence.price.fromPrice, {
      price: formatPrice(engagement.prices.es, "es", locale),
    }),
  };
}

/** Which booking page each page's button opens (BOOK-01, DD-04). */
export const bookingPage = {
  home: "healthCheck",
  rates: "discovery",
  dueDiligence: "discovery",
} as const satisfies Record<string, "healthCheck" | "discovery">;

export function bookingUrl(
  page: keyof typeof bookingPage,
  locale: Locale,
): string {
  return booking[bookingPage[page]][locale];
}
