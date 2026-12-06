# ADR-0007: One Token Source and No Colour Literals Outside It

**Status**: Proposed

**Date**: 2026-12-07

**Deciders**: Vicente Opaso (owner)

**Technical Context**: Design tokens and shared CSS for opa.so and consulting.opa.so; [spec](../specs/consulting-opa-so/spec.md) STYLE-01, PAGE-05, INV-01, decision D-08

---

## Context and Problem Statement

opa.so kept its design tokens (colours, type, spacing) as CSS custom properties in its own stylesheet, and a few colour values were also written as literals in TypeScript: the `themeColor` viewport metadata, the Windows tile colour, the web manifest and the Open Graph images, which `next/og` renders without CSS.

consulting.opa.so must look like opa.so and follow the same theme (STYLE-01). If each app keeps its own tokens, the two palettes drift the first time one of them changes. The spec also forbids hard-coded colours in page code (PAGE-05), and nothing enforced that before.

## Decision Drivers

- One palette for both sites; a change lands in one place (STYLE-01).
- No colour literal in app or shared component code (PAGE-05).
- No visual change to opa.so from the move: token values stay as they are (INV-01).
- The check must cover TypeScript and CSS, and run in CI with the existing lint and unit test jobs.
- Values that CSS custom properties cannot reach (metadata, manifest, OG images) still need one source.

## Considered Options

- **Option 1**: One `packages/tokens` workspace with the CSS custom properties and a small TypeScript module for the non-CSS values, plus a lint rule and a CSS scan test that forbid colour literals everywhere else.
- **Option 2**: One `packages/tokens` workspace, with review as the only check.
- **Option 3**: Generate tokens from a JSON source (Style Dictionary or similar) into CSS and TypeScript.

## Decision Outcome

**Chosen option**: Option 1. It moves the existing values without changing them and adds a check that fails the build, with no new build step.

### What lives where

| Place                            | Holds                                                                                          |
| -------------------------------- | ---------------------------------------------------------------------------------------------- |
| `packages/tokens/src/tokens.css` | Every colour, type, spacing and High Contrast custom property, light and dark                  |
| `packages/tokens/src/index.ts`   | `themeColor`, `tileColor`, `manifestColors` and the OG image colours, for code CSS can't reach |
| `packages/ui/src/styles/*.css`   | Shared CSS (base, nav, footer); uses custom properties only                                    |
| `apps/*/styles/`                 | Each app's page layout; uses custom properties only                                            |

### How it is enforced

- **ESLint rule `opaso/no-colour-literals`** (`packages/config/eslint-colour-literals.mjs`): reports a hex colour (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`) or an `rgb()`, `rgba()`, `hsl()` or `hsla()` call in any string, template literal or JSX text outside `packages/tokens`. HTML entities (`&#123;`) and hex-like fragments inside ids and anchors are not reported. Test files are exempt, because they assert the values.
- **CSS scan test** (`packages/config/test/colour-literals.test.mjs`): ESLint does not read CSS, so this test scans every `.css` file outside `packages/tokens` with the same pattern and fails on a match.
- **Contrast test** (`packages/tokens/test/palette-contrast.test.ts`): checks the text, accent and rule colours against their contrast targets in each theme (AA for the defaults, AAA for High Contrast muted text), so a token change cannot lower contrast unnoticed.

### Consequences

- **Good**: Both sites change palette in one commit; drift cannot happen silently.
- **Good**: A colour literal in a page or component fails lint or the unit tests in CI.
- **Good**: No build step or generator to maintain.
- **Bad**: Some values exist twice inside `packages/tokens` (CSS and the TypeScript constants for metadata and OG images). `tokens.test.ts` pins both to opa.so's values, so a change to one fails until the other is checked.
- **Neutral**: Fonts, sizes and spacing are tokens too, but only colours are checked automatically. Review covers the rest (PAGE-05).

## Pros and Cons of the Options

### Option 1: Token package with a lint rule and a CSS scan (chosen)

- Good: Enforced in CI; small; values unchanged.
- Bad: The pattern can miss colour keywords (`red`) and `color-mix()` with literal arguments; review covers those.

### Option 2: Token package, review only

- Good: No new tooling.
- Bad: PAGE-05 is not enforced; literals come back over time.

### Option 3: Generated tokens

- Good: One source for CSS and TypeScript with no duplication.
- Bad: A generator and build step for a palette of a few dozen values; more to maintain than it saves.

## Validation

- `packages/config/test/colour-literals.test.mjs`: the pattern matches each literal form and skips entities, anchors and ids; the rule allows `packages/tokens` only; the CSS scan finds no literal outside `packages/tokens`.
- `packages/tokens/test/tokens.test.ts`: `tokens.css` and the TypeScript constants keep opa.so's values.
- `packages/tokens/test/palette-contrast.test.ts`: contrast pairs per theme.
- The visual regression suite: no unintended change to opa.so (INV-01, D-08).

## Links

- [Spec](../specs/consulting-opa-so/spec.md) STYLE-01, PAGE-05; [plan](../specs/consulting-opa-so/plan.md)
- [ADR-0003](./0003-high-contrast-mode-conforming-alternate.md): High Contrast as the conforming alternate
- [ADR-0005](./0005-monorepo-pnpm-workspaces-turborepo.md): the shared packages
- [ADR-0006](./0006-shared-preference-cookies-next-themes-bridge.md): shared preference cookies
- [Design system](../DESIGN_SYSTEM.md)
