/**
 * The landing page's section ids, as in the design reference, so anchors
 * from the header, the contents list and the hero all point at the same
 * place.
 */
export const landingSectionIds = {
  problem: "problem",
  practices: "practices",
  engagements: "services",
  process: "process",
  trackRecord: "proof",
  faq: "faq",
  contact: "contact",
  partnerTerms: "partner-terms",
} as const;

/** The contents list's targets, in the order of the reference (§01–§07). */
export const contentsOrder = [
  landingSectionIds.problem,
  landingSectionIds.practices,
  landingSectionIds.engagements,
  landingSectionIds.process,
  landingSectionIds.trackRecord,
  landingSectionIds.faq,
  landingSectionIds.contact,
] as const;
