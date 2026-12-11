/**
 * Landing page copy (English), word for word from
 * docs/design-reference/consulting/design-reference-home.html. Prices,
 * names and the partner terms are not here: they come from pricing.ts and
 * en/shared.ts. Placeholders: {price}, {discount}.
 */
export const home = {
  meta: {
    title: "Vicente Opaso — Consulting",
    description:
      "Your teams already use Claude Code, Cursor or Copilot. I add the process, guardrails and documentation that make AI-generated code reviewable, traceable and safe to merge — backed by 15+ years of frontend architecture and engineering leadership.",
    social: {
      title: "AI-Native Engineering Governance — Vicente Opaso",
      description:
        "Fixed-scope engagements that make AI-generated code reviewable and safe to merge. Remote across the EU, UK and US, on-site in the EU, in English or Spanish. Start with a free 30-minute call.",
    },
    card: {
      offer:
        "Guardrails as code for teams shipping with Claude Code, Cursor and Copilot.",
      cta: "Free AI Engineering Health Check",
    },
  },
  header: {
    location: "● MÁLAGA · REMOTE · ON-SITE ACROSS THE EU",
    nav: {
      practices: "PRACTICES",
      engagements: "ENGAGEMENTS",
      process: "PROCESS",
      contact: "CONTACT",
    },
  },
  hero: {
    eyebrow: "◈ INDEPENDENT PRACTICE — VICENTE OPASO",
    heading: { lead: "AI-native engineering, ", accent: "governed." },
    intro:
      "Your teams already use Claude Code, Cursor or Copilot. I add the process, guardrails and documentation that make AI-generated code reviewable, traceable and safe to merge — backed by 15+ years of frontend architecture and engineering leadership.",
    primaryCta: "BOOK A FREE HEALTH CHECK →",
    secondaryCta: "SEE ENGAGEMENTS ↓",
  },
  contents: {
    navLabel: "Contents",
    label: "CONTENTS ————",
    items: [
      { number: "§01", title: "THE PROBLEM", summary: "— Adoption ≠ results" },
      { number: "§02", title: "PRACTICES", summary: "— Three areas" },
      { number: "§03", title: "ENGAGEMENTS", summary: "— Scope & pricing" },
      { number: "§04", title: "HOW I WORK", summary: "— PRs, not slides" },
      { number: "§05", title: "TRACK RECORD", summary: "— Verified work" },
      { number: "§06", title: "FAQ", summary: "— Short answers" },
      { number: "§07", title: "CONTACT", summary: "— Let's talk" },
    ],
  },
  figures: {
    label: "Key figures",
    items: [
      { value: "15+ yrs", label: "Architecture & engineering leadership" },
      { value: "€1B+", label: "Annual B2B revenue on platforms I architected" },
      {
        value: "40%",
        label: "Less deployment friction via CI/CD modernization",
      },
      {
        value: "EN · ES",
        label: "Native in both. Remote-first, on-site across the EU.",
      },
    ],
  },
  problem: {
    number: "§01",
    heading: "Adoption is universal. Results aren't.",
    intro:
      "AI amplifies the system it lands in. Without guardrails, it amplifies the mess: faster delivery, less stability, and reviewers who can't tell what the agent assumed.",
    stats: [
      {
        value: "90%",
        claim:
          "of technology professionals use AI at work — and AI adoption still correlates with higher delivery instability.",
        source: "DORA 2025, State of AI-assisted Software Development",
      },
      {
        value: "29%",
        claim:
          "of developers trust the accuracy of AI tools, down from 40% a year earlier.",
        source: "Stack Overflow Developer Survey 2025",
      },
      {
        value: "40%+",
        claim:
          "of agentic AI projects are predicted to be cancelled by end of 2027 — inadequate risk controls among the causes.",
        source: "Gartner, June 2025",
      },
    ],
  },
  practices: {
    number: "§02",
    heading: "One lead practice. Two that make it stick.",
    items: [
      {
        practice: "A",
        label: "A — LEAD PRACTICE",
        title: "AI-Native Engineering Governance",
        summary:
          "Make AI-assisted development safe, measurable and scalable — with governance that lives in the repo, not in a policy PDF.",
        points: [
          "Agent-ready codebases (AX): AGENTS.md / CLAUDE.md, conventions, structure",
          "Guardrails as code: permission rules, hooks, CI gates, CodeQL, AI review",
          "Spec-Driven Development (SDD) rollout",
          "Engineering constitution, ADRs, standards",
          "DORA baseline and AI-impact measurement",
        ],
      },
      {
        practice: "B",
        label: "B — SPECIALIZATION",
        title: "Frontend Architecture & Design Systems",
        summary:
          "Composable platforms and design systems that teams — and their agents — can build on consistently.",
        points: [
          "Frontend architecture reviews (React, TypeScript, Next.js)",
          "Microfrontend and composable platform strategy",
          "Design system audits, governance and inner-sourcing",
          "Accessibility (WCAG 2.1) and Core Web Vitals",
          "AI-ready design systems: tokens, docs and components agents can use",
        ],
      },
      {
        practice: "C",
        label: "C — LEADERSHIP",
        title: "Technical & Engineering Leadership",
        summary:
          "Fractional or interim leadership for teams that need direction, structure and a DevEx foundation.",
        points: [
          "Fractional Tech Lead / Engineering Manager",
          "Interim engineering leadership while you hire",
          "Team structure, onboarding and career frameworks",
          "CI/CD automation and delivery governance",
          "Communities of Practice — AI and frontend",
        ],
      },
    ],
  },
  engagements: {
    number: "§03",
    heading: "Engagements",
    intro:
      "Advisory, fixed scope, fixed price. Each step's output is the next step's input. The full rate card is shared after the Health Check.",
    columns: {
      engagement: "ENGAGEMENT",
      duration: "DURATION",
      outcome: "YOU GET",
      price: "PRICE",
    },
    groups: { startHere: "START HERE", then: "THEN" },
    rows: [
      {
        id: "health-check",
        group: "startHere",
        duration: "30 min",
        outcome:
          "Your team scored against DORA's seven AI capabilities, with the three gaps to close first",
      },
      {
        id: "ax-audit",
        group: "startHere",
        duration: "2 weeks",
        outcome:
          "One team and its repos scored on 8 dimensions of agent-readiness, with evidence, a risk register and a 90-day roadmap",
      },
      {
        id: "workshop-half-day",
        group: "startHere",
        duration: "Half a day",
        outcome:
          "Up to 15 engineers, remote. Agentic coding with specs and context files, and the CI gates that keep quality up",
      },
      {
        id: "workshop",
        group: "startHere",
        duration: "1 day",
        outcome:
          "Up to 15 engineers, on your own repo. Shared conventions, starter context files and a review checklist",
      },
      {
        id: "frontend-architecture-review",
        group: "startHere",
        duration: "2 weeks",
        outcome:
          "Architecture, performance, accessibility and delivery assessment with ADR-ready recommendations",
      },
      {
        id: "design-system-audit",
        group: "startHere",
        duration: "2–3 weeks",
        outcome:
          "Adoption, governance, tokens, docs and contribution model, a WCAG 2.1 AA check of core components, and a read-only MCP prototype that lets coding agents use your components",
      },
      {
        id: "tech-due-diligence",
        group: "startHere",
        duration: "5 working days",
        outcome:
          "For investors: a written memo on how a target company builds software with AI, from architecture and delivery to governance and key-person risk",
      },
      {
        id: "guardrails-sprint",
        group: "then",
        duration: "3–4 weeks",
        outcome:
          "Constitution, ADRs, AGENTS.md / CLAUDE.md, permission rules, hooks, CI gates and a PR template with an assumptions ledger — drafted with your team, merged by your engineers",
      },
      {
        id: "sdd-pilot",
        group: "then",
        duration: "4–6 weeks",
        outcome:
          "I coach one team through a real feature: spec → plan → tasks → implement, measured against a baseline",
      },
      {
        id: "fractional-lead",
        group: "then",
        duration: "2–4 days / mo",
        outcome:
          "Technical direction, governance upkeep, metrics and tool-churn reviews, leadership advisory",
      },
      {
        id: "interim-leadership",
        group: "then",
        duration: "3–6 months",
        outcome:
          "Interim EM or architecture lead while you hire: team structure, onboarding, delivery governance",
      },
      {
        id: "community-of-practice",
        group: "then",
        duration: "6–8 weeks",
        outcome:
          "Charter, champions network, cadence and playbook for an AI or frontend practice",
      },
    ],
    free: "Free",
    fromPrice: "from {price}",
    rateCard: "Rate card",
    partnerTag: "PARTNER RATE −{discount}",
    footnote:
      "Prices exclude VAT. Teams outside Spain are quoted in their region's tier. On-site travel billed at cost.",
    partnerTermsSummary: "Partner rate terms",
  },
  process: {
    number: "§04",
    heading: "Pull requests, not slide decks.",
    steps: [
      {
        number: "01 —",
        title: "Diagnose",
        detail: "A short audit of one team and one repo. Baseline first.",
      },
      {
        number: "02 —",
        title: "Implement",
        detail:
          "Guardrails, specs and docs drafted with your team, merged by your engineers.",
      },
      {
        number: "03 —",
        title: "Measure",
        detail: "Compare against the baseline. Decide what to scale — or stop.",
      },
      {
        number: "04 —",
        title: "Hand over",
        detail: "Your team owns everything. Tool-agnostic. No lock-in.",
      },
    ],
  },
  trackRecord: {
    number: "§05",
    heading: "Track record",
    intro: "Verified work only. Details on the CV.",
    caseStudy: {
      label: "THIS SITE IS THE CASE STUDY",
      intro:
        "Built with Spec-Driven Development and a public governance stack:",
      stack: [
        "CONSTITUTION.md",
        "ADRs",
        "AI_GUARDRAILS.md",
        "Lighthouse CI",
        "Vitest",
        "Playwright",
        "CodeQL",
      ],
      repoLink: "SEE THE REPO ↗",
      repoUrl: "https://github.com/vicenteopaso/vicenteopaso-sdd",
    },
    credentials: [
      {
        name: "CARLSBERG GROUP",
        detail:
          "Frontend architecture for B2B e-commerce supporting €1B+ annual revenue. Built and led the open-source Malty Design System; founded the first Frontend Community of Practice.",
      },
      {
        name: "EUROCONTROL",
        detail:
          'Coordinated a 10-person team on the EUROCONTROL Design System and NMUI microfrontends for safety-critical aviation. ~40% less deployment friction; "Formal Thread" traceability framework.',
      },
      {
        name: "NEXTHINK",
        detail:
          "Managed the web engineering team. Automated governance (CodeQL, GitHub Actions, Copilot, PR templates, branch protections), AI-augmented workflows, spec-driven practices. Core Web Vitals +25%.",
      },
      {
        name: "INDEPENDENT · 2026",
        detail:
          "Architected and built a greenfield PWA for a confidential client with SDD as the governing methodology from day one.",
      },
      {
        name: "GREYGOO",
        detail:
          "Co-founded and ran a digital studio for eight years — General Motors, GO GROUND (NCAA), Paulson Institute.",
      },
      {
        name: "PRACTICE LAB",
        detail:
          "A multi-agent delivery pipeline exposed as an MCP server, and a layered governance setup for Claude Code: permission deny-rules, guard hooks, git hooks, commit templates.",
      },
    ],
  },
  faq: {
    number: "§06",
    heading: "FAQ",
    items: [
      {
        question: "Which tools do you support?",
        answer:
          "Claude Code, Cursor, GitHub Copilot, Codex and similar agents. The approach is tool-agnostic — tools change every quarter.",
      },
      {
        question: "Do you write our code?",
        answer:
          "No. Engagements are advisory. I write the governance layer — specs, standards, ADRs, templates, rule and CI configs — and your engineers review, merge and own it. I need read-only access, never write access to your product code.",
      },
      {
        question: "Do you replace our platform team?",
        answer:
          "No. I equip your platform or DevEx team and hand everything over.",
      },
      {
        question: "Do you cover the EU AI Act?",
        answer:
          "I help document AI usage policies and AI-literacy measures for engineering. Legal advice should come from your counsel.",
      },
      {
        question: "Where do you work?",
        answer:
          "Remote with teams in the EU, UK, US and Latin America, in English or Spanish. On-site anywhere in the EU on request; travel billed at cost.",
      },
      {
        question: "Can Spanish companies use FUNDAE training credit?",
        answer:
          "Often, in part. The workshops can count as FUNDAE-subsidised training (formación bonificada). The credit usually covers part of the fee, not all of it, and the training has to be notified before it starts; your gestoría or training provider handles that.",
      },
    ],
  },
  contact: {
    number: "§07",
    heading: {
      lead: "Is AI speeding you up — or just making you ",
      accent: "busier?",
    },
    intro:
      "Book a free 30-minute Health Check. You'll leave with a scorecard and three things to fix first.",
    partnerNote: {
      lead: "Case-study partners:",
      body: "the AX Audit is {discount} off in exchange for an anonymized case study and one reference call. Limited places each quarter.",
      termsLink: "Terms ↓",
    },
    bookCta: "BOOK A HEALTH CHECK →",
  },
};
