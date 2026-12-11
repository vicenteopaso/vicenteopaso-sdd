import { type Pricing, pricingSchema, type Tier } from "./schema";

/**
 * Every price, in one place (CONT-02), from the rate card reference
 * (docs/design-reference/consulting/design-reference-rates.html) and
 * docs/specs/consulting-packages/spec.md (PKG-01). Amounts
 * are whole units of the tier's currency, before VAT.
 */
export const tiers = ["es", "eu", "us"] as const satisfies readonly Tier[]; // Spain · EU/UK · US

export const currencyByTier = {
  es: "EUR",
  eu: "EUR",
  us: "USD",
} as const satisfies Record<Tier, string>;

const fixed = (amount: number) => ({ kind: "fixed", amount }) as const;
const range = (min: number, max: number) =>
  ({ kind: "range", min, max }) as const;
const free = { kind: "free" } as const;

export const pricing: Pricing = pricingSchema.parse({
  validUntil: "2027-06-30",
  engagements: [
    // A — AI-native engineering governance
    {
      id: "health-check",
      practice: "A",
      effort: { kind: "none" },
      prices: { es: free, eu: free, us: free },
      publicPrice: false,
    },
    {
      id: "ax-audit",
      practice: "A",
      effort: { kind: "days", days: 6 },
      prices: { es: fixed(3900), eu: fixed(6000), us: fixed(8000) },
      publicPrice: true,
    },
    {
      id: "workshop-half-day",
      practice: "A",
      effort: { kind: "days", days: 1 },
      prices: { es: fixed(1900), eu: fixed(2900), us: fixed(3900) },
      publicPrice: true,
    },
    {
      id: "workshop",
      practice: "A",
      effort: { kind: "days", days: 2 },
      prices: { es: fixed(3500), eu: fixed(4900), us: fixed(6500) },
      publicPrice: true,
    },
    {
      id: "guardrails-sprint",
      practice: "A",
      effort: { kind: "days", days: 12 },
      prices: { es: fixed(9000), eu: fixed(15000), us: fixed(20000) },
      publicPrice: false,
    },
    {
      id: "sdd-pilot",
      practice: "A",
      effort: { kind: "days", days: 15 },
      prices: { es: fixed(12000), eu: fixed(20000), us: fixed(27000) },
      publicPrice: false,
    },
    // B — Frontend architecture & design systems
    {
      id: "frontend-architecture-review",
      practice: "B",
      effort: { kind: "days", days: 7 },
      prices: { es: fixed(4500), eu: fixed(7500), us: fixed(10000) },
      publicPrice: true,
    },
    {
      id: "design-system-audit",
      practice: "B",
      effort: { kind: "days", days: 8 },
      prices: { es: fixed(5500), eu: fixed(9000), us: fixed(12000) },
      publicPrice: true,
    },
    // C — Technical & engineering leadership
    {
      id: "fractional-lead",
      practice: "C",
      effort: { kind: "perMonth" },
      prices: {
        es: range(2500, 4500),
        eu: range(4000, 7500),
        us: range(5500, 10000),
      },
      publicPrice: false,
    },
    {
      id: "interim-leadership",
      practice: "C",
      effort: { kind: "perDay" },
      prices: { es: fixed(650), eu: fixed(900), us: fixed(1200) },
      publicPrice: false,
    },
    {
      id: "community-of-practice",
      practice: "C",
      effort: { kind: "days", days: 6 },
      prices: { es: fixed(4500), eu: fixed(6500), us: fixed(8500) },
      publicPrice: false,
    },
    // Ad hoc
    {
      id: "tech-due-diligence",
      practice: "adhoc",
      effort: { kind: "days", days: 4 },
      prices: { es: fixed(2500), eu: fixed(3500), us: fixed(4500) },
      publicPrice: true,
    },
    {
      id: "advisory-day",
      practice: "adhoc",
      effort: { kind: "perDay" },
      prices: { es: fixed(750), eu: fixed(1100), us: fixed(1500) },
      publicPrice: false,
    },
  ],
  partnerRate: {
    // One switch hides the tag, the contact note, the terms and the
    // rate card row (CONT-04).
    enabled: true,
    discount: 0.35,
    appliesTo: "ax-audit",
    endsOn: "2027-06-30",
    // Explicit, not computed (they are rounded).
    prices: { es: 2500, eu: 3900, us: 5200 },
  },
});
