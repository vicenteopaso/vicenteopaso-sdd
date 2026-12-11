# Spec: workshop formats, Design System AI-Readiness Audit, technical due diligence

**Status**: Proposed (awaiting owner approval in the PR)

**Date**: 2026-12-11

**Owner**: Vicente Opaso

**Parent spec**: [consulting-opa-so/spec.md](../consulting-opa-so/spec.md). Everything there still applies; this spec changes the engagements and adds one page.

---

## 1. Goal

Turn three offers into things a buyer can see and price on consulting.opa.so:

1. **Workshops**: a half-day format beside the full day, both priced at market rate, with a note for Spanish buyers on FUNDAE training credit.
2. **Design System AI-Readiness Audit**: the existing design system audit, renamed and given a public "from" price, with two named deliverables (a WCAG 2.1 AA check of core components and a read-only MCP prototype).
3. **Technical due diligence for investors**: a new fixed-price engagement with its own page, `/{locale}/due-diligence`.

## 2. Requirements

### 2.1 Engagements and prices

- **PKG-01**: `pricing.ts` holds every new or changed price (CONT-02 unchanged). Before VAT:

  | Engagement (id)                                                  | Effort | Spain  | EU / UK | US      | Public "from" |
  | ---------------------------------------------------------------- | ------ | ------ | ------- | ------- | ------------- |
  | Governed AI Coding Workshop, half day (`workshop-half-day`, new) | 1 day  | €1,900 | €2,900  | $3,900  | Yes           |
  | Governed AI Coding Workshop, full day (`workshop`)               | 2 days | €3,500 | €4,900  | $6,500  | Yes           |
  | Design System AI-Readiness Audit (`design-system-audit`)         | 8 days | €5,500 | €9,000  | $12,000 | Yes (was No)  |
  | AI-Era Technical Due Diligence (`tech-due-diligence`, new)       | 4 days | €2,500 | €3,500  | $4,500  | Yes           |

  Before this spec, the full-day workshop was €2,000 / €4,500 / $6,000. The design system audit's prices are unchanged.

- **PKG-02**: Workshops are capped at 15 engineers (was 20). The half day is remote only.
- **PKG-03**: The landing page's "Start here" group lists, in order: Health Check, AX Audit, half-day workshop, full-day workshop, Frontend Architecture Review, Design System AI-Readiness Audit, AI-Era Technical Due Diligence. "Then" keeps the rest, in their order.
- **PKG-04**: The rate card lists the due diligence under "Ad hoc", before the Advisory day.
- **PKG-05**: The FAQ gains one entry on FUNDAE: the credit can cover part of a workshop's fee, not all of it, and the training has to be notified before it starts. No figures, because FUNDAE's hourly modules and notice periods change.
- **PKG-06**: This replaces the list in parent CONT-03. Public "from" prices are now: AX Audit €3,900, half-day workshop €1,900, full-day workshop €3,500, Frontend Architecture Review €4,500, Design System AI-Readiness Audit €5,500, AI-Era Technical Due Diligence €2,500.

### 2.2 Due diligence page

- **DD-01**: `/en/due-diligence` and `/es/due-diligence`: indexed, in `sitemap.xml`, with hreflang alternates and its own title, description and 1200×630 Open Graph image (as SEO-01). `/due-diligence` gets a 307 to the localized path (ROUTE-01).
- **DD-02**: Sections, in order: hero (one `<h1>`), what the memo covers, out of scope, how it works (an `<ol>`), price, FAQ (a `<dl>`), contact. One `<h2>` per section after the hero.
- **DD-03**: The price is the engagement's Spain "from" price from `pricing.ts`, with the same footnote rules as the landing page (VAT, regional tier). No price is typed into the page's copy.
- **DD-04**: The booking button opens the 15-minute discovery call (`booking.discovery`), tagged `utm_medium=dueDiligence`. The fallback email shows beside it (BOOK-06).
- **DD-05**: The landing page's due diligence row links its name to the page. No other row links anywhere (CONT-03's "Rate card" stays text).
- **DD-06**: `llms.txt` lists the page under "Pages". The MCP server lists the engagement with its public price, as it does every landing row (MCP-03 unchanged). The page itself is not an MCP resource.
- **DD-07**: The copy makes no claim of past due diligence work. It describes the review, its scope and its limits, and points to the verified track record on the landing page.
- **DD-08**: The price states what it covers: one company, one product, one engineering team and up to 3 repositories (the rate card row says the same). A wider scope is quoted before any work starts, so the fixed price never binds an open-ended review.

### 2.3 Copy

- **COPY-01**: The English copy for the landing and rate card changes is written into the design references (`docs/design-reference/consulting/design-reference-{home,rates}.html`) first, so the word-for-word tests keep holding.
- **COPY-02**: The due diligence page has no HTML design reference. Its copy is final in `content/{en,es}/due-diligence.ts` once you approve this PR, and its layout reuses the landing page's section styles.
- **COPY-03**: All new Spanish copy uses usted/ustedes and is marked `needs-native-review` (ES-05).

## 3. Decisions for your approval

- **P-01 Prices**: the table in PKG-01. The research benchmarks behind it: full-day team workshops on agentic coding at €4,500–4,900 and half days from €2,500 in the EU; fixed-price pre-investment code reviews at $1,500–£4,000. The Spain tier sits below the EU tier, as everywhere else on the rate card.
- **P-02 Due diligence commitments**: the FAQ says the review is read-only, under a mutual NDA, and that no copy of the target's code is kept after the readout. Change or remove these if they don't match how you want to work.
- **P-03 Group**: the due diligence sits in the rate card's "Ad hoc" group rather than a new practice, so `practice` keeps its four values.

## 4. Out of scope

- A public Spanish workshop cohort and any checkout (Stripe) on the site.
- An investor-specific Cal.com event: the discovery call is used until one exists.
- A design reference HTML for the due diligence page (COPY-02).
