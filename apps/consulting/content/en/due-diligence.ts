/**
 * Due diligence page copy (English), DD-02 in
 * docs/specs/consulting-packages/spec.md. This page has no HTML design
 * reference: this file is its final copy (COPY-02). The price comes from
 * pricing.ts ("tech-due-diligence"). Placeholder: {price}.
 */
export const dueDiligence = {
  meta: {
    title: "AI-Era Technical Due Diligence — Vicente Opaso",
    description:
      "A fixed-price review of how a startup builds software with AI: architecture, delivery, AI-coding governance, quality gates and key-person risk. A written memo for investors in five working days, before the LOI.",
    social: {
      title: "Technical due diligence for AI-built startups — Vicente Opaso",
      description:
        "A written memo for investors in five working days, at a fixed price: architecture, delivery, AI-coding governance and key-person risk.",
    },
    card: {
      offer: "Technical due diligence for the AI era, before the LOI.",
      cta: "Book a 15-minute call",
    },
  },
  hero: {
    eyebrow: "◈ FOR INVESTORS — TECHNICAL DUE DILIGENCE",
    heading: { lead: "AI-built code: ", accent: "asset or liability?" },
    intro:
      "Most startups now ship code written with Claude Code, Cursor or Copilot. Far fewer govern it. In five working days I review how a target company builds software and write you a memo you can act on before the LOI.",
    primaryCta: "BOOK A 15-MIN CALL →",
    backLink: "← ALL ENGAGEMENTS",
  },
  covers: {
    number: "§01",
    heading: "What the memo covers",
    intro:
      "One company, one written memo, with evidence for every finding and a rough cost for fixing each red flag after the deal.",
    items: [
      {
        title: "Architecture and code health",
        detail:
          "Frontend architecture, structure, dependencies, test coverage, accessibility and performance.",
      },
      {
        title: "Delivery",
        detail:
          "CI/CD, release cadence, code review, and how a change reaches production.",
      },
      {
        title: "AI-coding governance",
        detail:
          "Which coding agents the team uses, which specs, rules and review gates apply to their output, and where nothing does.",
      },
      {
        title: "Quality gates",
        detail:
          "Tests, static analysis, security scanning, and what actually blocks a merge.",
      },
      {
        title: "Team and key-person risk",
        detail:
          "Who holds the knowledge, how it is documented, and how quickly a new engineer becomes productive.",
      },
      {
        title: "Red flags",
        detail:
          "What would worry me as an investor, ranked, with what fixing each one would take.",
      },
    ],
  },
  outOfScope: {
    number: "§02",
    heading: "Out of scope",
    items: [
      "Infrastructure, cloud cost and DevOps reviews",
      "Penetration testing and security certification",
      "Backend scalability and data architecture at scale",
      "Legal, IP and licence review",
    ],
    note: "Where I see risk in these areas, the memo says so, so you know where to look next.",
  },
  process: {
    number: "§03",
    heading: "How it works",
    steps: [
      {
        number: "01 —",
        title: "NDA",
        detail: "A mutual NDA, signed before any access.",
      },
      {
        number: "02 —",
        title: "Access",
        detail:
          "Read-only access to the repositories and CI, and two calls with the tech lead.",
      },
      {
        number: "03 —",
        title: "Review",
        detail: "Five working days from access to the written memo.",
      },
      {
        number: "04 —",
        title: "Readout",
        detail:
          "A 45-minute call to walk through the findings. The memo is yours to share with your investment committee.",
      },
    ],
  },
  price: {
    number: "§04",
    heading: "Price",
    fromPrice: "from {price}",
    detail:
      "Fixed price for one company, one product, one engineering team and up to 5 repositories, excluding VAT. A wider scope (more repositories, products or teams) is quoted before any work starts. Investors outside Spain are quoted in their region's tier.",
    payment: "50% on signature, 50% on delivery of the memo.",
  },
  faq: {
    number: "§05",
    heading: "FAQ",
    items: [
      {
        question: "Who is it for?",
        answer:
          "Seed and Series A investors, angel syndicates, accelerators, and buyers of small software companies. Founders preparing a round can commission it too, to fix issues before investors find them.",
      },
      {
        question: "Why you?",
        answer:
          "15+ years of frontend architecture and engineering leadership, at Carlsberg Group, EUROCONTROL and Nexthink among others, and hands-on work making AI-assisted delivery governed and measurable. The track record is on the main page.",
      },
      {
        question: "What happens to the target's code?",
        answer:
          "I work read-only and under NDA, and I keep no copy of the code after the readout.",
      },
      {
        question: "Can it go faster?",
        answer:
          "Sometimes. Tell me the deadline on the call and I will say honestly whether five working days can become fewer.",
      },
    ],
  },
  contact: {
    number: "§06",
    heading: { lead: "Have a deal in the ", accent: "pipeline?" },
    intro:
      "Book a 15-minute call. I will tell you whether this review fits before you sign anything.",
    bookCta: "BOOK A 15-MIN CALL →",
  },
};
