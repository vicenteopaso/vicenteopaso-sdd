/**
 * Placeholder copy for the phase 4 scaffold: each page renders only its
 * <h1>, word for word from the design references
 * (docs/design-reference/consulting). Phase 5 replaces this file with the
 * typed content model (content/schema.ts, en/*, es/*; ADR-0010).
 *
 * There is no Spanish copy until phase 8 (ES-01), so the Spanish pages show
 * the English heading, marked lang="en" for screen readers.
 */
export const placeholder = {
  home: {
    title: "Vicente Opaso — Consulting",
    description:
      "Your teams already use Claude Code, Cursor or Copilot. I add the process, guardrails and documentation that make AI-generated code reviewable, traceable and safe to merge — backed by 15+ years of frontend architecture and engineering leadership.",
    heading: { lead: "AI-native engineering, ", accent: "governed." },
  },
  rates: {
    title: "Vicente Opaso — Rate Card",
    description:
      "Prices depend on where the engagement is budgeted. All engagements are advisory: I work with read-only access, and your engineers own every change to your code.",
    heading: { lead: "Fixed scope. ", accent: "Fixed price." },
  },
} as const;

export type PlaceholderPage = keyof typeof placeholder;
