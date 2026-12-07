# ADR-0010: Consulting Content as Typed Modules

**Status**: Accepted

**Date**: 2026-12-07

**Deciders**: Vicente Opaso (owner)

**Technical Context**: Copy, prices and booking configuration of consulting.opa.so; [spec](../specs/consulting-opa-so/spec.md) CONT-01 to CONT-07, BOOK-01; [plan](../specs/consulting-opa-so/plan.md) phase 5

---

## Context and Problem Statement

opa.so keeps its copy in JSON (`i18n/*/ui.json`) and its long-form content in Markdown with front matter. consulting.opa.so is mostly prices and engagement data:

- 11 engagements with prices in 3 tiers and 2 currencies.
- 5 price shapes: fixed, range, per day, per month and free.
- A partner rate that depends on one engagement's prices.
- A validity date.
- Booking links that must be Cal.com pages.

The same prices appear on two pages and, later, in the MCP server (phase 10).

A price typed twice will drift. A partner rate that disagrees with the price it discounts is a commercial error. A booking link that silently falls back to nothing loses a lead. JSON and Markdown can hold the values, but they cannot express those rules or fail the build when one is broken.

## Decision Drivers

- One source per price (CONT-02). The landing page "from" prices, the rate card and the MCP server all read it.
- The build fails on invalid content, with no silent fallback (CONT-07).
- The content can be checked against the design references in a unit test (CONT-05).
- One switch removes the partner rate everywhere (CONT-04).
- Copy stays editable by someone who does not read React.

## Considered Options

- **Option 1**: TypeScript modules in `apps/consulting/content/`, validated with zod when imported.
- **Option 2**: JSON files like opa.so's, with a JSON Schema and a validation script.
- **Option 3**: Markdown with front matter for copy, JSON for prices.

## Decision Outcome

**Chosen option**: Option 1. The data, its types and its rules sit in one place. Any page that imports invalid content fails to build, and with no extra step.

### Layout

| File                   | Holds                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------ |
| `content/schema.ts`    | zod schemas for prices, booking and the copy of each page                                              |
| `content/pricing.ts`   | Tiers, currency per tier, every engagement and its prices, the validity date, `partnerRate`            |
| `content/site.ts`      | Booking links (Cal.com) and `fallbackEmail`; name, email and profiles from `@opaso/identity`           |
| `content/en/home.ts`   | Landing page copy, word for word from the design reference                                             |
| `content/en/rates.ts`  | Rate card copy, word for word from the design reference                                                |
| `content/en/shared.ts` | Engagement names and the partner rate conditions, which both pages show                                |
| `content/index.ts`     | Parses every locale, cross-checks the copy against `pricing.ts`, and builds the views the pages render |

The Spanish files (`content/es/*`) arrive in phase 8. Until then, Spanish pages get the English copy, marked `lang="en"`.

### Rules

- **Copy never repeats data.** Prices, dates and the discount are formatted from `pricing.ts` and filled into placeholders (`{price}`, `{discount}`, `{endsOn}`). `fill` throws on a placeholder with no value.
- **Components never format.** Pages render views from `content/index.ts`: `landingEngagements`, `rateCardGroups`, `partnerRateView`, `bookingUrl`. These format prices in the page's language, apply the `publicPrice` rule and add the partner rate to its engagement's row.
- **The partner rate is all or nothing.** When `partnerRate.enabled` is false, `partnerRateView` returns `null`. The tag, the contact note, the terms and the rate card row all come from it, so none of them can render on its own.
- **Validation on import.** `pricing.ts`, `site.ts` and `index.ts` parse their data when first imported:
  - Engagement ids are unique.
  - The partner rate names an engagement with a fixed price in every tier.
  - Each range's minimum is below its maximum.
  - Dates are ISO dates.
  - Booking links are `https://cal.com/<user>/<event>`.
  - Every engagement has a name and a scope line in each locale.

### Consequences

- **Good**: A price, date or booking link changes in one place. The build fails if it is invalid.
- **Good**: `content.test.ts` compares the content with the design references, table cell by table cell, and keeps each partner price within 2% of `price × (1 − discount)`.
- **Good**: The MCP server (phase 10) can import the same modules and views.
- **Bad**: A copy edit needs a TypeScript file, not a JSON or Markdown one, and so a code review. Strings are plain object literals, so the edit itself is no harder than in JSON.
- **Neutral**: The two apps keep different content conventions. opa.so's content is long-form prose, where Markdown fits better.

## Pros and Cons of the Options

### Option 1: TypeScript modules with zod (chosen)

- Good: Types, rules and data in one place; build-time failure without extra tooling.
- Bad: Content lives in code files.

### Option 2: JSON with JSON Schema

- Good: Same convention as opa.so's UI strings.
- Bad: Cross-field rules (the partner rate against its engagement) need a separate script. Types must be generated or written twice.

### Option 3: Markdown and JSON

- Good: Comfortable for long copy.
- Bad: This site's copy is short, structured strings. Splitting it across two formats adds a loader for little gain.

## Validation

- `apps/consulting/test/unit/content.test.ts`:
  - Every English string appears in its design reference.
  - Both price tables match the references cell for cell.
  - Each partner price is within 2% of the computed one.
  - Turning off `partnerRate.enabled` removes every partner element.
  - The schema rejects invalid pricing.
  - Each page and locale resolves to the right Cal.com URL, and non-Cal.com URLs are rejected.

## Links

- [Spec](../specs/consulting-opa-so/spec.md) CONT-01 to CONT-07, BOOK-01; [plan](../specs/consulting-opa-so/plan.md)
- [ADR-0005](./0005-monorepo-pnpm-workspaces-turborepo.md): the shared packages, including `@opaso/identity`
- [zod](https://zod.dev)
