/**
 * Rate card copy (English), word for word from
 * docs/design-reference/consulting/design-reference-rates.html. Prices,
 * names and the partner terms are not here: they come from pricing.ts and
 * en/shared.ts. Placeholders: {days}, {discount}; the validity date comes
 * from pricing.validUntil.
 */
export const rates = {
  meta: {
    title: "Vicente Opaso — Rate Card",
    description:
      "Prices depend on where the engagement is budgeted. All engagements are advisory: I work with read-only access, and your engineers own every change to your code.",
    social: {
      title: "Rate Card 2027 — Vicente Opaso, AI Engineering Consulting",
      description:
        "The price and scope of every engagement. Advisory only: read-only access, and your engineers own every change.",
    },
    card: {
      offer: "Every engagement, priced for Spain, the EU / UK and the US.",
      cta: "Free AI Engineering Health Check",
    },
  },
  header: { badge: "PRIVATE · NOT INDEXED · /RATES" },
  hero: {
    eyebrow: "◈ RATE CARD 2027 — VICENTE OPASO",
    heading: { lead: "Fixed scope. ", accent: "Fixed price." },
    intro:
      "Prices depend on where the engagement is budgeted. All engagements are advisory: I work with read-only access, and your engineers own every change to your code.",
    validUntil: "VALID UNTIL",
    currency: {
      label: "CURRENCY",
      value: "EUR, USD for US clients. Excl. VAT",
    },
  },
  table: {
    label: "Rate card",
    columns: {
      engagement: "ENGAGEMENT",
      effort: "EFFORT",
      es: "SPAIN",
      eu: "EU / UK",
      us: "US",
    },
    groups: {
      A: "A — AI-NATIVE ENGINEERING GOVERNANCE",
      B: "B — FRONTEND ARCHITECTURE & DESIGN SYSTEMS",
      C: "C — TECHNICAL & ENGINEERING LEADERSHIP",
      adhoc: "AD HOC",
    },
    scope: {
      "health-check": "30 min call + self-assessment",
      "ax-audit": "1 team, up to 3 repos, 2 weeks",
      "workshop-half-day": "4 hours, up to 15 engineers, remote",
      workshop: "1 day, up to 15 engineers, remote or on-site",
      "guardrails-sprint": "3–4 weeks, 1–2 repos",
      "sdd-pilot": "4–6 weeks, 1 team, 1 feature",
      "frontend-architecture-review": "1 platform, 2 weeks",
      "design-system-audit":
        "2–3 weeks, 1 design system, with a WCAG 2.1 AA check and an MCP prototype",
      "fractional-lead": "2–4 days a month, 3-month minimum",
      "interim-leadership": "3–6 months, 3–5 days a week",
      "community-of-practice": "6–8 weeks, then optional monthly facilitation",
      "tech-due-diligence":
        "1 company, 1 product, 1 team, up to 5 repos, a written memo in 5 working days, under NDA",
      "advisory-day": "Architecture or governance review, decision support",
    },
    effort: {
      none: "—",
      oneDay: "1 day",
      days: "{days} days",
      perDay: "per day",
      perMonth: "per month",
    },
    free: "Free",
    partnerRow: {
      tag: "PARTNER RATE −{discount}",
      note: "Limited places each quarter. See terms.",
    },
  },
  terms: {
    heading: "TERMS",
    payment: {
      term: "PAYMENT",
      detail:
        "Fixed-price work: 50% on signature, 50% at the readout. Retainers: monthly in advance, 3-month minimum, 30 days' notice.",
    },
    partnerRate: {
      term: "PARTNER RATE",
      detail:
        "{discount} off the AX Audit in exchange for an anonymized case study and one reference call.",
    },
    tier: {
      term: "TIER",
      detail:
        "Set by where the engagement is budgeted, not where the team sits.",
    },
    onSite: {
      term: "ON-SITE",
      detail: "Anywhere in the EU. Travel and accommodation billed at cost.",
    },
    access: {
      term: "ACCESS",
      detail:
        "Read-only to repos and CI. Your engineers make every change to your code.",
    },
    ip: {
      term: "IP",
      detail:
        "You own the deliverables. My templates and tooling are licensed to you for internal use.",
    },
  },
  cta: { book: "BOOK A DISCOVERY CALL →" },
};
