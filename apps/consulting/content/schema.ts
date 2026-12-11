import { z } from "zod";

// No JIT: zod's eval probe (`new Function`) breaks the strict CSP, which
// browsers report as an issue even though zod catches the error. Parsing
// runs once per locale at import, so the faster path is not needed.
z.config({ jitless: true });

/**
 * zod schemas for everything in content/ (CONT-01, ADR-0010). Each content
 * module parses its own data with these when it is first imported, so a
 * build that renders any page fails on invalid content: there is no silent
 * fallback (CONT-07).
 */

// ── Pricing ─────────────────────────────────────────────────────────────

const practiceSchema = z.enum(["A", "B", "C", "adhoc"]);

const amount = z.number().int().positive();

/** One tier's price. The unit (per day, per month) is part of the effort. */
const priceSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("free") }),
  z.object({ kind: z.literal("fixed"), amount }),
  z
    .object({ kind: z.literal("range"), min: amount, max: amount })
    .refine((range) => range.min < range.max, "min must be below max"),
]);

/** Days of work for a fixed-scope engagement, or the billing unit. */
const effortSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("none") }),
  z.object({ kind: z.literal("days"), days: amount }),
  z.object({ kind: z.literal("perDay") }),
  z.object({ kind: z.literal("perMonth") }),
]);

const engagementSchema = z.object({
  /** kebab-case: lowercase words joined by single hyphens. */
  id: z
    .string()
    .refine(
      (id) => id.split("-").every((word) => /^[a-z0-9]+$/.test(word)),
      "must be kebab-case",
    ),
  practice: practiceSchema,
  effort: effortSchema,
  prices: z.object({ es: priceSchema, eu: priceSchema, us: priceSchema }),
  /** Shows its Spain-tier price as "from" on the landing page (CONT-03). */
  publicPrice: z.boolean(),
});

const isoDate = z.iso.date();

const partnerRateSchema = z.object({
  enabled: z.boolean(),
  discount: z.number().gt(0).lt(1),
  appliesTo: z.string(),
  endsOn: isoDate,
  /** Explicit, not computed: they are rounded (CONT-05 checks they are close). */
  prices: z.object({ es: amount, eu: amount, us: amount }),
});

export const pricingSchema = z
  .object({
    validUntil: isoDate,
    engagements: z.array(engagementSchema).min(1),
    partnerRate: partnerRateSchema,
  })
  .superRefine((pricing, ctx) => {
    const ids = pricing.engagements.map((engagement) => engagement.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({
        code: "custom",
        message: "engagement ids must be unique",
      });
    }
    const target = pricing.engagements.find(
      (engagement) => engagement.id === pricing.partnerRate.appliesTo,
    );
    if (!target) {
      ctx.addIssue({
        code: "custom",
        path: ["partnerRate", "appliesTo"],
        message: "partnerRate.appliesTo must name an engagement",
      });
    } else if (
      Object.values(target.prices).some((price) => price.kind !== "fixed")
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["partnerRate", "appliesTo"],
        message: "the partner rate needs a fixed price in every tier",
      });
    }
  });

// ── Site and booking ────────────────────────────────────────────────────

/** A Cal.com booking page: https://cal.com/<user>/<event> (CONT-07). */
export const calComUrlSchema = z.url().refine((value) => {
  // zod runs this even after z.url() fails, so parse defensively.
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return (
    url.protocol === "https:" &&
    url.hostname === "cal.com" &&
    url.pathname.split("/").filter(Boolean).length >= 2
  );
}, "must be an https://cal.com/<user>/<event> URL");

const perLocale = <T extends z.ZodType>(schema: T) =>
  z.object({ en: schema, es: schema });

export const bookingSchema = z.object({
  healthCheck: perLocale(calComUrlSchema),
  discovery: perLocale(calComUrlSchema),
  fallbackEmail: z.email(),
});

// ── Copy ────────────────────────────────────────────────────────────────

/** Copy as written: never trimmed, because a heading's lead ends in a space. */
const text = z
  .string()
  .refine((value) => value.trim() !== "", "must not be blank");

/** A heading whose last words are set in the accent colour. */
const accentHeading = z.object({ lead: text, accent: text });

/**
 * The page's <title> and description, and its share preview (CONSULT-17):
 * `social` is og:title and og:description, written to add to the image
 * rather than repeat it; `card` is the image's offer line and CTA.
 */
const pageMeta = z.object({
  title: text,
  description: text,
  social: z.object({ title: text, description: text }),
  card: z.object({ offer: text, cta: text }),
});

/** Names of every engagement, shared by the landing page and the rate card. */
export const engagementNamesSchema = z.record(z.string(), text);

export const homeSchema = z.object({
  meta: pageMeta,
  header: z.object({
    location: text,
    nav: z.object({
      practices: text,
      engagements: text,
      process: text,
      contact: text,
    }),
  }),
  hero: z.object({
    eyebrow: text,
    heading: accentHeading,
    intro: text,
    primaryCta: text,
    secondaryCta: text,
  }),
  contents: z.object({
    /** The contents list's accessible name. */
    navLabel: text,
    label: text,
    items: z
      .array(z.object({ number: text, title: text, summary: text }))
      .length(7),
  }),
  figures: z.object({
    label: text,
    items: z.array(z.object({ value: text, label: text })).length(4),
  }),
  problem: z.object({
    number: text,
    heading: text,
    intro: text,
    stats: z
      .array(z.object({ value: text, claim: text, source: text }))
      .length(3),
  }),
  practices: z.object({
    number: text,
    heading: text,
    items: z
      .array(
        z.object({
          practice: z.enum(["A", "B", "C"]),
          label: text,
          title: text,
          summary: text,
          points: z.array(text).min(1),
        }),
      )
      .length(3),
  }),
  engagements: z.object({
    number: text,
    heading: text,
    intro: text,
    columns: z.object({
      engagement: text,
      duration: text,
      outcome: text,
      price: text,
    }),
    groups: z.object({ startHere: text, then: text }),
    /** Landing page rows, in order; names come from engagementNames. */
    rows: z
      .array(
        z.object({
          id: z.string(),
          group: z.enum(["startHere", "then"]),
          duration: text,
          outcome: text,
        }),
      )
      .min(1),
    free: text,
    /** "from {price}" for engagements with publicPrice (CONT-03). */
    fromPrice: text.includes("{price}"),
    rateCard: text,
    /** "PARTNER RATE −{discount}" */
    partnerTag: text.includes("{discount}"),
    footnote: text,
    partnerTermsSummary: text,
  }),
  process: z.object({
    number: text,
    heading: text,
    steps: z
      .array(z.object({ number: text, title: text, detail: text }))
      .length(4),
  }),
  trackRecord: z.object({
    number: text,
    heading: text,
    intro: text,
    caseStudy: z.object({
      label: text,
      intro: text,
      stack: z.array(text).min(1),
      repoLink: text,
      repoUrl: z.url(),
    }),
    credentials: z.array(z.object({ name: text, detail: text })).length(6),
  }),
  faq: z.object({
    number: text,
    heading: text,
    items: z.array(z.object({ question: text, answer: text })).min(1),
  }),
  contact: z.object({
    number: text,
    heading: accentHeading,
    intro: text,
    partnerNote: z.object({
      lead: text,
      /** "the AX Audit is {discount} off in exchange for …" */
      body: text.includes("{discount}"),
      termsLink: text,
    }),
    bookCta: text,
  }),
});

export const ratesSchema = z.object({
  meta: pageMeta,
  header: z.object({ badge: text }),
  hero: z.object({
    eyebrow: text,
    heading: accentHeading,
    intro: text,
    validUntil: text,
    currency: z.object({ label: text, value: text }),
  }),
  table: z.object({
    label: text,
    columns: z.object({
      engagement: text,
      effort: text,
      es: text,
      eu: text,
      us: text,
    }),
    groups: z.object({ A: text, B: text, C: text, adhoc: text }),
    /** Scope line under each engagement's name, by engagement id. */
    scope: z.record(z.string(), text),
    effort: z.object({
      none: text,
      /** Effort of exactly one day ("1 day"): "{days} days" would read "1 days". */
      oneDay: text,
      /** "{days} days" */
      days: text.includes("{days}"),
      perDay: text,
      perMonth: text,
    }),
    free: text,
    partnerRow: z.object({
      tag: text.includes("{discount}"),
      note: text,
    }),
  }),
  terms: z.object({
    heading: text,
    payment: z.object({ term: text, detail: text }),
    partnerRate: z.object({
      term: text,
      /** "{discount} off the AX Audit in exchange for …" */
      detail: text.includes("{discount}"),
    }),
    tier: z.object({ term: text, detail: text }),
    onSite: z.object({ term: text, detail: text }),
    access: z.object({ term: text, detail: text }),
    ip: z.object({ term: text, detail: text }),
  }),
  cta: z.object({ book: text }),
});

/**
 * The due diligence page (DD-02): copy only. Its price comes from
 * pricing.ts through dueDiligenceView (DD-03).
 */
export const dueDiligenceSchema = z.object({
  meta: pageMeta,
  hero: z.object({
    eyebrow: text,
    heading: accentHeading,
    intro: text,
    primaryCta: text,
    backLink: text,
  }),
  covers: z.object({
    number: text,
    heading: text,
    intro: text,
    items: z.array(z.object({ title: text, detail: text })).min(1),
  }),
  outOfScope: z.object({
    number: text,
    heading: text,
    items: z.array(text).min(1),
    note: text,
  }),
  process: z.object({
    number: text,
    heading: text,
    steps: z
      .array(z.object({ number: text, title: text, detail: text }))
      .min(1),
  }),
  price: z.object({
    number: text,
    heading: text,
    /** "from {price}" */
    fromPrice: text.includes("{price}"),
    detail: text,
    payment: text,
  }),
  faq: z.object({
    number: text,
    heading: text,
    items: z.array(z.object({ question: text, answer: text })).min(1),
  }),
  contact: z.object({
    number: text,
    heading: accentHeading,
    intro: text,
    bookCta: text,
  }),
});

/** Partner rate conditions, shown on both pages ("{endsOn}" is a date). */
export const partnerTermsSchema = z.array(text).length(5);

export type Tier = "es" | "eu" | "us";
export type Price = z.infer<typeof priceSchema>;
export type Effort = z.infer<typeof effortSchema>;
export type Engagement = z.infer<typeof engagementSchema>;
export type Pricing = z.infer<typeof pricingSchema>;
export type Booking = z.infer<typeof bookingSchema>;
export type HomeContent = z.infer<typeof homeSchema>;
export type RatesContent = z.infer<typeof ratesSchema>;
export type DueDiligenceContent = z.infer<typeof dueDiligenceSchema>;
