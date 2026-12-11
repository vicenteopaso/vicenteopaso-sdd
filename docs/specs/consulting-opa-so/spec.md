# Spec: monorepo conversion and consulting.opa.so

**Status**: Proposed (phase 1, awaiting owner approval)

**Date**: 2026-12-06

**Owner**: Vicente Opaso

**Companion documents**: [plan.md](./plan.md) (structure, phases, ADRs, Vercel and DNS steps, risks) and [tasks.md](./tasks.md) (task list per phase).

**Design references**: [design-reference-home.html](../../design-reference/consulting/design-reference-home.html) and [design-reference-rates.html](../../design-reference/consulting/design-reference-rates.html). They are the source of truth for layout, hierarchy and final English copy, and nothing else (see [§5](#5-design-reference-rules)).

---

## 1. Goal

1. Convert this repository into a monorepo without changing what opa.so looks like or does.
2. Extract opa.so's tokens, components, i18n and preferences into shared packages.
3. Add a second app, **consulting.opa.so**: a bilingual (EN/ES) landing page and an unlisted rate card.
4. Link opa.so to the consulting site, and redirect `opa.so/consulting` to it.
5. Add a read-only public MCP server to the consulting app.

The aim for phases 2 and 3: **no unintended change to opa.so**. Small visual differences from moving to shared styles are acceptable when they are intended and shown in the PR's screenshots (D-08). Headers, redirects, routes and machine-readable endpoints do not change (INV-04).

---

## 2. What the repository looks like today

Everything below was read from the repository at `origin/main` (71dcc62) on 2026-12-06.

### 2.1 Governance

| Item                  | Finding                                                                                                                                                                                                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Precedence            | `docs/CONSTITUTION.md` → `sdd.yaml` → ADRs → other docs → code.                                                                                                                                                                                                                            |
| Invariants that apply | CONSTITUTION-02 (`sdd.yaml` matches the code), -03 (no cross-layer imports), -04 (no infra in UI), -06 (a new layer needs an ADR and an SDD update), -07 (no weaker security), -09 (no a11y regression), -10 (no SEO regression), -11 (all routes and text locale-aware).                  |
| ADRs                  | 0001–0004 exist. **The next number is 0005.** 0002 is missing from the README index (fixed in phase 2). `architecture-change` PRs must link an ADR (`pr-template.yml`).                                                                                                                    |
| `sdd.yaml`            | Single-app spec: boundaries for `app/`, `lib/`, `content/`. Must become monorepo-aware in phase 2. `sdd.schema.json` allows extra properties, so `apps:` and `packages:` sections fit without a schema change.                                                                             |
| AI guardrails         | `scripts/check-pr-tests.mjs` requires test changes when `app/` or `lib/` change. Its paths are hard-coded and must follow the move.                                                                                                                                                        |
| Coverage              | 90% minimum on lines, statements, branches and functions, ratcheted upwards in `vitest.config.ts`.                                                                                                                                                                                         |
| Required checks       | A repository ruleset on `main` requires: `Analyze (JavaScript/TypeScript)`, `CodeQL`, `Coverage Report`, `Build & Verify`, `Performance Audit`, `A11y Audit`, `AI Guardrails - Test Coverage`. The PR must be up to date with `main`. **Job names must not change**; a skipped job passes. |
| Code owners           | `* @vicenteopaso`.                                                                                                                                                                                                                                                                         |

### 2.2 Stack and tooling

- Next.js 16.4 (App Router, `typedRoutes`, `experimental.globalNotFound`), React 19.3, TypeScript 6, Tailwind v4, zod 4.
- pnpm 12.18 (`packageManager`), Node 24 (`engines`, `.nvmrc`, `engineStrict`). A `pnpm-workspace.yaml` already exists, but only for `allowBuilds`, `overrides` and `peerDependencyRules`; it declares no packages.
- Vitest (jsdom), Playwright (E2E, visual, a11y with axe), Lighthouse CI, knip, ESLint (security, jsx-a11y, simple-import-sort), Prettier, husky with lint-staged.
- Sentry (lazy-loaded after page load), Vercel Analytics and Speed Insights (cookieless), Cloudflare Turnstile and Formspree on the contact form.

### 2.3 Routing and i18n

- The root layout is `app/[lang]/layout.tsx` (ADR-0004). It renders `<html lang>` per locale, `generateStaticParams` gives `en` and `es`, and `dynamicParams = false`. Unmatched URLs render `app/global-not-found.tsx`.
- `proxy.ts` redirects unprefixed paths with **307** to `/{locale}{path}`. Locale order: `preferred-locale` cookie, then `Accept-Language`, then `en`. It also 404s bot probes, and forwards `x-opaso-locale` for the 404 page. Its matcher is a literal that lists every known route; `test/unit/proxy-matcher.test.ts` fails when a route is missing from it.
- UI strings: `i18n/{en,es}/ui.json` and `i18n/{en,es}/site-data.json`, read through `lib/i18n` (`getTranslations`, `useTranslations`).
- Content: Markdown with zod-validated frontmatter in `content/{en,es}/*.md`, the CV in `content/{en,es}/cv.json` (zod, plain text only).
- **Spanish content is machine-translated**: `scripts/translate.mjs` and `translate.yml` run DeepL over `content/en` and `i18n/en`.
- SEO: `lib/seo.ts` is the single source for site config, `pageMetadata()` (canonical and hreflang), JSON-LD builders and `INDEXABLE_PATHS`. `app/sitemap.ts` and `app/robots.ts` generate both files. OG images come from `next/og` routes per locale.

### 2.4 Theming

- Tokens live in `styles/globals.css`: a legacy set (`--bg-app`, `--accent` and so on) and the live **`--v3-*` set**, each with `:root` (light), `.dark`, `:root[data-contrast="more"]` and `:root.dark[data-contrast="more"]` blocks. `styles/v3/*.css` contains no colour literals.
- Theme: `next-themes` (`attribute="class"`, `defaultTheme="system"`). The nav toggle is binary: it flips to the opposite of what shows, and clears the override when that opposite is the OS theme (`lib/theme.ts`).
- High Contrast (ADR-0003, WCAG G174): `data-contrast="more"` on `<html>`, applied before paint by an inline script (`lib/contrast.ts`). It follows `prefers-contrast: more` until the visitor chooses.
- **Modes**: theme (light or dark) and contrast (default or more) are independent, so there are **four rendered combinations**. The brief's "three modes" are covered by testing all four.
- **Colour literals outside the token file** (they must move into `packages/tokens` in phase 3, values unchanged): `app/[lang]/layout.tsx` (`themeColor`, `msapplication-TileColor`, `::selection` `#fff`), `app/[lang]/manifest.webmanifest/route.ts` (`background_color`, `theme_color`), and `lib/og-home-image.tsx` (an eight-colour OG palette that is **not** the `--v3-*` palette).
- Fonts: Inter, Instrument Serif and JetBrains Mono through `next/font/google`; DM Sans self-hosted (`app/fonts/dm-sans`).
- **Contrast exception**: the dark default accent `#b3141c` is 3.0:1, below 4.5:1 for small text. ADR-0003 makes High Contrast the conforming alternate, and the axe suite gates `color-contrast` on High Contrast for the dark theme only.

### 2.5 Preferences, cookies and consent

| Preference | Where it lives today                                                                                                                 | Read by                                |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------- |
| Theme      | `localStorage.theme` (`next-themes`)                                                                                                 | `next-themes` init script              |
| Contrast   | `localStorage.contrast` (`"more"` or `"default"`)                                                                                    | `contrastInitScript`, `ContrastToggle` |
| Language   | Host-only cookie `preferred-locale` (`path=/; max-age=1 year; SameSite=Lax`, **no `Secure`**) and `localStorage["preferred-locale"]` | `proxy.ts` (cookie), `LocaleProvider`  |

**There is no consent banner.** opa.so sets no non-essential cookies, so it asks for no consent. The cookie policy lists Cloudflare's `cf_clearance` (strictly necessary, only when the contact form loads Turnstile) and `preferred-locale` (functional), and says analytics is cookieless. "Consent behaviour stays exactly as opa.so has it today" therefore means: **no banner on either site**. See [D-01](#d-01-consent).

### 2.6 Security headers

`next.config.mjs` sets, in production only: CSP (`script-src` self, Turnstile, Sentry CDN, `'unsafe-inline'`; `frame-src` Turnstile; `connect-src` self, Turnstile, Formspree, Sentry ingest; `frame-ancestors 'none'`), COOP `same-origin`, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, a restrictive `Permissions-Policy`, and HSTS with `includeSubDomains; preload` (which already covers `consulting.opa.so`).

### 2.7 Machine-readable entry points

- Profile API: `/api/profile/{lang}`, static, assembled by `lib/profile.ts` from `cv.json` and `profile-preferences.json` (which holds the LinkedIn and GitHub URLs).
- Content API: `/api/content/{lang}/{slug}`.
- `public/llms.txt`, `public/llms-full.txt` and `public/.well-known/mcp.json` advertise both APIs.
- WebMCP polyfill (`@mcp-b/global`), loaded after the first interaction on desktop only.

### 2.8 CI and deployment

- **Deploys are CI-driven.** `vercel.json` sets `git.deploymentEnabled: false`. `.github/workflows/vercel.yml` runs `vercel pull`, `vercel build` and `vercel deploy --prebuilt` with the secrets `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` and `VERCEL_TOKEN`: a preview per same-repo PR, production on push to `main`.
  - Consequence: Vercel's "Ignored Build Step" never runs. `turbo-ignore` has to run as a step in `vercel.yml`. See [D-07](#d-07-affected-only-deploys).
- `ci.yml` "Build & Verify" runs lint, typecheck, knip, secret scan, link validation, coverage, build, then Playwright E2E, visual and a11y. Separate workflows: Coverage Report, Lighthouse CI (desktop and mobile, budgets in `lighthouserc.js`, pages read from the prerender manifest), Accessibility, CodeQL (weekly and per PR), security audit, SDD check, PR template check.
- Visual regression today covers only the home page and the CV (light, dark, mobile), with loose tolerances (`threshold: 0.5`, `maxDiffPixels: 200`). It is **not** enough to prove "no visible change" across the move.
- Dependabot covers `npm` at `/` and `github-actions`.

### 2.9 Contact and identity data already on opa.so

- Email: hard-coded in `i18n/*/ui.json` strings (`contact.email`, `hero.email`, `cv.*`).
- LinkedIn and GitHub: `content/*/profile-preferences.json` and `ui.json`; also `public/.well-known/mcp.json`.
- Experience: `content/*/cv.json`. The consulting track-record rows are **different, final copy**, so they stay consulting content. Only identity data (name, email, LinkedIn, GitHub, site URLs) moves to a shared package. See [D-11](#d-11-shared-identity-data).

---

## 3. Requirements

Requirement IDs are referenced from [tasks.md](./tasks.md) and from tests.

### 3.1 Monorepo (phases 2–3)

- **MONO-01**: `apps/opa-so` holds the current app, moved with `git mv` so `git log --follow` keeps history.
- **MONO-02**: pnpm workspaces (`apps/*`, `packages/*`) and Turborepo, with Vercel Remote Cache.
- **MONO-03**: Packages `tokens`, `ui`, `i18n`, `preferences`, `config`, and `identity` (see D-11). Apps import packages; packages never import apps; `ui` may import `tokens`, `i18n` and `preferences`; `tokens` imports nothing. An ESLint boundary rule enforces this (CONSTITUTION-03).
- **MONO-04**: On PRs, CI runs only affected tasks (`turbo run <task> --filter=...[origin/main]`). On `main`, it runs everything.
- **MONO-05**: Each app deploys only when it or one of its packages changes.
- **MONO-06**: Governance docs stay at the root and cover both apps. An app adds its own section only where it really differs.
- **MONO-07**: Required check names stay as they are (§2.1).

### 3.2 opa.so invariance (phases 2–3)

- **INV-01**: No unintended visual change. Intended changes (for example from shared CSS) are listed in the PR with before and after screenshots at 360 px and 1280 px, light and dark (§7.1, D-08).
- **INV-02**: The existing unit, E2E and a11y suites pass, apart from import paths. Visual baselines may be updated where a change is intended and shown in the PR.
- **INV-03**: Lighthouse budgets in `lighthouserc.js` hold.
- **INV-04**: Response headers, redirects, `sitemap.xml`, `robots.txt`, `llms.txt`, the Profile API and the Content API return the same bytes (a header and body snapshot test, §7.1).

### 3.3 Shared styling (phase 3)

- **STYLE-01**: One set of design tokens (`packages/tokens`) and one set of shared CSS (base, typography, nav, footer, section markers, buttons, ruled lists) in `packages/ui`. Both apps import them. An app's own CSS covers only its page-specific layout and uses tokens only.
- **STYLE-02**: Theme and High Contrast work the same way in both apps, from the same code: `next-themes` with today's configuration and toggle rule (`lib/theme.ts`), and today's contrast init script (`lib/contrast.ts`), both moved into shared packages and backed by the shared cookies (PREF-01, D-03).

### 3.4 Shared preferences (phase 3)

- **PREF-01**: Theme, High Contrast and language preferences live in first-party cookies with `Domain=.opa.so; Path=/; Secure; SameSite=Lax`, so both sites read the same values.
  - **Theme is one setting across both sites**: choosing light on opa.so renders consulting.opa.so in light, and the other way round; the same for dark and for system (following the OS). The cookie holds `light`, `dark` or `system`; no cookie means `system`.
  - High Contrast holds `more` or `default`; no cookie means "follow the OS".
  - Language holds `en` or `es`.
- **PREF-02**: Visitors are migrated once: an existing `localStorage.theme`, `localStorage.contrast`, `localStorage["preferred-locale"]` or host-only `preferred-locale` cookie is copied to the shared cookie, then the old copies are removed (except `localStorage.theme`, see D-02). When both an old value and a shared cookie exist, the shared cookie wins.
- **PREF-03**: Behaviour is otherwise unchanged: system theme by default, the binary toggle rule in `lib/theme.ts`, OS contrast until a choice is made, no flash of the wrong theme or contrast before paint.
- **PREF-04**: Both apps use the same preference components. Neither app has a consent banner (D-01).
- **PREF-05**: The consulting app sets no non-essential cookies of its own. The Cal.com embed loads only after a click.

### 3.5 Consulting app: routes (phases 4, 7, 8)

| Path                                       | Behaviour                         | Indexed | In sitemap |
| ------------------------------------------ | --------------------------------- | ------- | ---------- |
| `/`                                        | 307 to `/en` or `/es`             | —       | —          |
| `/en`, `/es`                               | Landing page                      | Yes     | Yes        |
| `/rates`                                   | 307 to `/en/rates` or `/es/rates` | —       | —          |
| `/en/rates`, `/es/rates`                   | Rate card                         | **No**  | **No**     |
| `/en/due-diligence`, `/es/due-diligence`   | Due diligence page (DD-01)        | Yes     | Yes        |
| `/mcp`                                     | MCP endpoint (phase 10)           | —       | —          |
| `/sitemap.xml`, `/robots.txt`, `/llms.txt` | Consulting's own files            | —       | —          |

- **ROUTE-01**: Any unprefixed path gets a 307 to its localized path, keeping the query string. Locale order: shared language cookie, then `Accept-Language`, then `en`. Uses `packages/i18n`.
- **ROUTE-02**: The URL fragment is never sent to the server, so the server cannot keep it. Browsers re-attach the original fragment to a redirect target that has none ([RFC 9110 §10.2.2](https://www.rfc-editor.org/rfc/rfc9110#section-10.2.2)), so `/rates#terms` lands on `/en/rates#terms`. The E2E test asserts what the browser ends up on, not the `Location` header.
- **ROUTE-03**: `hreflang` alternates link `/en/*` and `/es/*`, plus `x-default` (pointing at `/en/*`, as on opa.so). The EN/ES switch keeps the reader on the same page.
- **ROUTE-04**: The rate card pages send `<meta name="robots" content="noindex, nofollow">` **and** `X-Robots-Tag: noindex, nofollow`. They are left out of `sitemap.xml`, the nav and every public page on both sites. `robots.txt` does **not** block them. ADR records that they are unlisted, not secret.
- **ROUTE-05**: Consulting's `sitemap.xml` lists `/en` and `/es`, and the due diligence pages (DD-01).

### 3.6 Consulting app: content model (phase 5)

- **CONT-01**: All copy, prices and booking configuration live in `apps/consulting/content/` as typed TypeScript modules, validated with zod at build time. Components never hard-code copy, prices or URLs.

  ```
  content/
    site.ts          # name, contact email, booking links, social links (identity re-exported from packages/identity)
    pricing.ts       # every price, in one place
    schema.ts        # zod schemas for all of the above
    en/home.ts  es/home.ts
    en/rates.ts es/rates.ts
  ```

  This differs from opa.so's JSON and Markdown convention, as the brief asks. ADR-0010 records why.

- **CONT-02**: `pricing.ts` defines `tiers = ["es", "eu", "us"]`, every engagement (id, practice A, B, C or ad hoc, name key, effort, price per tier, `publicPrice`), the rate card validity date, and `partnerRate` exactly as in the brief. Price shapes: fixed, range, per day, per month and free (the Health Check). Currency per tier: EUR for `es` and `eu`, USD for `us`.
- **CONT-03**: Public "from" prices on the landing page come from the Spain tier, only for `publicPrice: true`. All others show "Rate card", as text, never a link. The list of public prices is in [consulting-packages/spec.md](../consulting-packages/spec.md) (PKG-06), which replaced the original one (AX Audit €3,900, Workshop €2,000, Frontend Architecture Review €4,500).
- **CONT-04**: `partnerRate.enabled = false` removes the AX Audit tag, the contact note, the `<details>` terms on the landing page, and the rate card row and its terms entry.
- **CONT-05**: A unit test fails if any price rendered on either page differs from `pricing.ts`, or if a partner price is more than 2% from `price × (1 − discount)`. Today: €2,500 vs €2,535 (1.4%), €3,900 vs €3,900, $5,200 vs $5,200.
- **CONT-06**: EN and ES files have the same keys (a parity test, enforced from phase 8).
- **CONT-07**: The build fails if any booking URL is missing or not an `https://cal.com/` URL. No silent fallback.

### 3.7 Consulting app: pages (phases 6–7)

- **PAGE-01**: The landing page has the 11 sections of the brief, in order, with copy word for word from the reference.
- **PAGE-02**: The rate card has the 5 sections of the brief, in order, with copy word for word from the reference. Terms run Payment, Partner rate, Tier, On-site, Access, IP (D-09). Groups A, B, C and Ad hoc; columns Engagement, Effort, Spain, EU/UK, US; the partner rate inside the AX Audit row, not a row of its own (the owner's change, 2026-12-07): its tag above the name, its note under the scope, and each original price struck through in `<s>` beside the partner price.
- **PAGE-03**: Semantic HTML: one `<h1>`, `<h2>` per section, `<dl>` for the FAQ, terms and validity box, `<details>` for partner terms, `<ol>` for the process. The price table is a real `<table>` with `<th scope>` headers, because the reference's `div` grid is not accessible as a table.
- **PAGE-04**: Fluid layout. Every multi-column row stacks at 360 px. Only the rate card table may scroll sideways, inside its own focusable, labelled container.
- **PAGE-05**: No hard-coded colour, font, size or spacing. Each reference value maps to a token (§5).

### 3.8 Booking (phases 6–7)

- **BOOK-01**: Every "Book a Health Check" button uses `booking.healthCheck[locale]`; the rate card's "Book a discovery call" uses `booking.discovery[locale]`.
- **BOOK-02**: Each button is a real `<a href>` to the Cal.com URL with `target="_blank" rel="noopener noreferrer"`. Without JavaScript, if the embed fails, or in High Contrast mode, it stays a plain link.
- **BOOK-03**: The Cal.com embed script loads on the first click only. It opens as a popup and gets the current theme.
- **BOOK-04**: Bookings are tagged with `source=consulting.opa.so`, the locale and the page, if Cal.com supports it (to be checked against the embed docs in phase 6; recorded in the Assumptions ledger either way).
- **BOOK-05**: The consulting CSP allows only the Cal.com origins the embed needs, in `script-src`, `frame-src` and, if needed, `connect-src`.
- **BOOK-06**: `booking.fallbackEmail` shows beside each booking button.
- **BOOK-07**: No contact form in v1.

### 3.9 Spanish (phase 8)

- **ES-01**: `es/*.ts` translate the final English into neutral, professional Spanish, with `usted`/`ustedes`, never `vosotros`. Company and product names stay in English.
- **ES-02**: Key terms appear once with the English in brackets, e.g. "salvaguardas (guardrails)", "desarrollo guiado por especificaciones (SDD)".
- **ES-03**: The Health Check is "Diagnóstico de ingeniería con IA".
- **ES-04**: The Spanish title and meta description keep the tool names.
- **ES-05**: All ES copy lands in one PR, labelled `needs-native-review`. It is excluded from the DeepL pipeline (`scripts/translate.mjs` only reads `apps/opa-so`).

### 3.10 SEO and metadata (phase 8)

- **SEO-01**: Title, description and OG image per route and locale. OG images use `next/og` with the shared tokens and fonts.
  - Each OG image is a 1200×630 PNG in the dark design canvas: the wordmark, the page headline, one offer line and the "Free AI Engineering Health Check" CTA, with text kept 80 px from the edges so crops on WhatsApp, LinkedIn and X leave it whole. `/rates` gets its own image, labelled with the rate card's name.
  - `og:title` and `og:description` are share copy of their own (`meta.social`), written to add to the image, not repeat it. `og:locale` uses the same values as opa.so (`ogLocale` in `@opaso/i18n`).
  - An e2e test fetches each page's OG image and fails if it is missing or not 1200×630.
- **SEO-02**: JSON-LD `ProfessionalService` with `founder` `Person` (Vicente Opaso, `url` https://opa.so), `areaServed` (Spain, EU, UK, US), `availableLanguage` (en, es) and `sameAs` (opa.so, LinkedIn, GitHub). Not on the rate card.
- **SEO-03**: Canonical URLs on `https://consulting.opa.so/{locale}/...`.

### 3.11 Security (phases 3, 8)

- **SEC-01**: Security headers come from a shared base in `packages/config`. Each app extends only what it loads. opa.so's resulting headers are byte-identical to today's (INV-04).
- **SEC-02**: No secrets. The consulting app needs no environment variables in v1; `apps/consulting/.env.example` says so.

### 3.12 opa.so changes (phase 9)

- **OPA-01**: 308 redirects, keeping the query string: `/consulting` and `/consulting/*` → `https://consulting.opa.so/*`; `/en/consulting[/*]` → `https://consulting.opa.so/en/*`; `/es/consulting[/*]` → `https://consulting.opa.so/es/*`.
- **OPA-02**: A "Consulting ↗" nav item, a one-sentence "Consulting" entry in What I do, and a footer link, all to `https://consulting.opa.so/{locale}?utm_source=opa.so&utm_medium=<nav|section|footer>`.
- **OPA-03**: The consulting site appears in opa.so's `llms.txt` and in the Profile API response.
- **OPA-04**: All new opa.so copy (EN and ES) is proposed in the PR and published only once approved, word for word.
- **OPA-05**: The cookie and privacy policies (one set for both sites) name both hostnames and Cal.com. The wording changes are marked in the PR for legal review. The legal pages (privacy, cookies, accessibility, technical governance) live once, in `packages/legal`; each site serves them on its own domain (`opa.so/{locale}/cookie-policy`, `consulting.opa.so/{locale}/cookie-policy`), and consulting.opa.so's copies name opa.so's as canonical.

### 3.13 MCP server (phase 10)

- **MCP-01**: Read-only Streamable HTTP server at `https://consulting.opa.so/mcp`.
- **MCP-02**: Tools `list_practices`, `list_engagements`, `get_engagement`, `get_credentials`, `get_faq`, `get_booking_link`, each with `locale: "en" | "es"` (default `en`). Resources `consulting://en/home` and `consulting://es/home`.
- **MCP-03 (data rule)**: It reads only the landing-page content, never `content/*/rates.ts`. Prices: the Spain "from" price for `publicPrice: true`, otherwise `"On request (rate card)"`. The partner rate returns description and terms only when enabled, never prices. An ADR records the rule.
- **MCP-04**: No auth, no writes, no personal data, no logging of tool arguments, per-IP rate limiting, CORS and CSP only as wide as the endpoint needs.
- **MCP-05**: Listed in consulting's and opa.so's `llms.txt`.

---

## 4. Decisions that need your approval

Each has a recommended default. Approving the spec approves the defaults unless you say otherwise.

### D-01: Consent

opa.so has no consent banner (§2.5). **Recommended**: keep it that way on both sites. `packages/preferences` handles theme, contrast and language only; there is no consent component to share. The Cal.com iframe loads only after the visitor clicks "Book", and the privacy and cookie policies name Cal.com.
**For your legal review**: whether Cal.com's own cookies, set inside its iframe after that click, need a consent step. If they do, that is a new component, not a move of an existing one.

### D-02: Cookie names

Reusing `preferred-locale` with `Domain=.opa.so` would leave two cookies of the same name during migration (the old host-only one and the new domain one), and the browser sends both. **Recommended**: new names `opaso-theme`, `opaso-contrast` and `opaso-locale`. The migration reads the old values, writes the new cookies, then deletes the old `preferred-locale` cookie, `localStorage.contrast` and `localStorage["preferred-locale"]`. `localStorage.theme` stays, but only as the per-site copy `next-themes` reads, rewritten from the cookie on every load (D-03).

### D-03: One theme across both sites, with `next-themes` kept

**Decided (owner, 2026-12-06)**: both sites share one set of tokens, CSS and components (STYLE-01) **and** one theme setting (PREF-01). A manual choice of light, dark or system on either site applies on the other.

`next-themes` only reads and writes `localStorage`, which is per site. **Recommended**: keep `next-themes` and make the shared cookie the source of truth, with a small bridge in `packages/preferences`:

1. An inline `<head>` script (like today's contrast script) runs before `next-themes`' own script. It reads `opaso-theme` and writes the same value to `localStorage.theme`, or removes it for `system`. `next-themes` then paints the right theme with no flash.
2. The theme toggle in `packages/ui` calls `setTheme` and writes `opaso-theme` in the same step.
3. On load, a theme chosen on the other site is already in the cookie, so step 1 applies it.

This keeps `next-themes`' tested behaviour (class on `<html>`, system default, OS changes, tab sync) and changes only where the choice is stored. **Fallback**: if the bridge proves fragile in phase 3 (for example a `next-themes` upgrade changes its script order), replace `next-themes` with a small cookie-backed theme module that keeps the same contract. ADR-0006 records the choice.

Contrast uses the same cookie bridge: its init script reads `opaso-contrast` instead of `localStorage.contrast`.

**Scope**: the choice applies on the next page load on the other site. A tab already open on the other site updates when it reloads or navigates.

### D-04: Cookie domain without environment variables

Applies to the three preference cookies (PREF-01). The brief asks for "the cookie domain configured per environment" and also for "no environment variables". **Recommended**: derive the domain from the hostname at runtime.

| Host                                        | Cookie `Domain`  | `Secure`        |
| ------------------------------------------- | ---------------- | --------------- |
| `opa.so`, `*.opa.so`                        | `.opa.so`        | Yes             |
| `*.opa.test` (CI only)                      | `.opa.test`      | Only over HTTPS |
| Anything else (`*.vercel.app`, `localhost`) | none (host-only) | Only over HTTPS |

`vercel.app` is on the Public Suffix List, so two preview deployments can never share a cookie. **Recommended test strategy**:

- The cross-site test runs in CI against both production builds, with Chromium's `--host-resolver-rules` mapping `opa.test` and `consulting.opa.test` to the local servers. It is deterministic and needs no Vercel change.
- An optional smoke test on preview domains needs both projects to have preview domains under `opa.so` (Vercel "Preview Deployment Suffix" or branch domains). Say if you want that; it is a Vercel setting for you to apply.

### D-05: Colour contrast in the dark theme

**Decided (owner, 2026-12-06)**: follow ADR-0003 on both sites. opa.so's dark default accent fails 4.5:1 for small text by design, and that is a known, accepted gap: High Contrast mode is the conforming alternate. axe runs every combination; `color-contrast` is gated on High Contrast for the dark theme, exactly as on opa.so. Consulting's dark theme uses the same reds as opa.so's.

### D-06: Modes tested

Theme and contrast are independent (§2.4). **Recommended**: every visual and axe test runs light, dark, light + High Contrast and dark + High Contrast.

### D-07: Affected-only deploys

Vercel Git builds are off (§2.8), so a Vercel "Ignored Build Step" would never run. **Recommended**: `vercel.yml` gets one job per app. Each runs `npx turbo-ignore <app> --fallback=origin/main` first and stops cleanly when the app is unaffected. On `main` the fallback compares against the previous deployed commit. A second secret, `VERCEL_PROJECT_ID_CONSULTING`, selects the new project.

### D-08: Visual regression: proportionate, not pixel-perfect

**Decided (owner, 2026-12-06)**: some visual change is expected, so phase 2 is one PR and there is no exhaustive pixel baseline. The existing visual suite is extended to the main routes (§7.1) and runs as today. Where a phase changes how opa.so looks, the PR shows it with before and after screenshots, and the baselines are updated in the same PR. The response snapshot test stays strict: headers, redirects and endpoints must not change by accident.

### D-09: Order of the rate card terms

**Decided (owner, 2026-12-06)**: the reference's order: Payment, Partner rate, Tier, On-site, Access, IP.

### D-10: Hero "Book a free Health Check" button

In the reference it jumps to `#contact`. The brief says every "Book a Health Check" button opens Cal.com. **Recommended**: the hero button opens Cal.com too (it is a booking button). The "See engagements ↓" button stays an anchor.

### D-11: Shared identity data

The track-record copy in the reference differs from `cv.json`, so sharing experience data would change final copy. **Recommended**: a sixth package, `packages/identity`, holds only name, email, LinkedIn, GitHub, `https://opa.so` and `https://consulting.opa.so`. opa.so reads it where those values appear in code (Profile API links, JSON-LD `sameAs`, `mcp.json`). Strings in `ui.json` that contain the email stay as copy.

### D-12: The "Consulting" entry in What I do

What I do is a 3 × 2 grid of six tiles; a seventh breaks it. **Recommended**: one sentence with a link, under the grid. Wording is proposed in the phase 9 PR (OPA-04).

### D-13: ADRs land with their phase

**Recommended**: this PR lists each ADR with its decision ([plan.md §4](./plan.md#4-adrs-to-add)). Each ADR is written in full, as Proposed, in the PR of the phase that implements it.

---

## 5. Design reference rules

- Ignore `support.js`, `<x-dc>`, `<helmet>`, the `data-dc-script` block, and every inline colour, font, size, width and height.
- Rebuild as semantic components from `packages/ui`.
- Copy is final and used word for word. Nothing is invented: no claims, clients, metrics or testimonials beyond the reference.

### 5.1 Colour mapping

The reference was drawn in opa.so's **legacy** dark palette (`#05070a`, `#ff4040`), not the live `--v3-*` one. Each value maps to the nearest live token:

| Reference value        | Used for                                      | Token                                                                                                                                                                     |
| ---------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `#05070a`              | Page background                               | `--v3-bg`                                                                                                                                                                 |
| `#f6f1e7`              | Body text, strong rules                       | `--v3-fg`                                                                                                                                                                 |
| `#d8d2c6`              | Secondary body text                           | `--v3-fg` (no separate token; see note)                                                                                                                                   |
| `#8a847a`              | Muted text, mono labels                       | `--v3-muted`                                                                                                                                                              |
| `#2a2724`              | Hairline rules                                | `--v3-rule`                                                                                                                                                               |
| `#ff4040`              | Accent text, § markers, "Free", badges        | `--v3-accent-text` (text), `--v3-accent` (fills)                                                                                                                          |
| `#b91c1c`              | Primary button fill                           | `--v3-accent` with `--v3-on-accent` text                                                                                                                                  |
| `#05070a` on `#ff4040` | Badge text                                    | `--v3-on-accent`                                                                                                                                                          |
| `#f5f0e6` / `#0e0d0b`  | Light "lead practice" and track-record panels | Inverted block: background `--v3-fg`, text `--v3-bg`                                                                                                                      |
| `#b91c1c` on panel     | Red labels on the light panel                 | `--v3-accent-inverse`                                                                                                                                                     |
| `#3d3a35`              | Secondary text on the panel                   | `--v3-bg` (see note)                                                                                                                                                      |
| `#ebe4d8`              | Chip background on the panel                  | No token exists for a soft surface on an inverted block. Phase 3 adds `--v3-inverse-soft` to `packages/tokens` for each mode, contrast-tested; values proposed in that PR |
| `#140c0c`              | Partner-rate row tint                         | `--v3-bg-soft`                                                                                                                                                            |

**Note**: the reference uses a second, dimmer body-text colour (`#d8d2c6`, `#3d3a35`). opa.so has no such token. Mapping it to `--v3-fg` keeps contrast at its highest. If you want the two-level hierarchy, phase 3 adds `--v3-fg-soft` for each mode, checked by `palette-contrast.test.ts` (≥ 7:1). **Default**: no new token.

### 5.2 Type mapping

Inter → the body font token; JetBrains Mono → the mono token; 800 weight and negative tracking on headings → the existing heading styles. Sizes and spacing map to the existing scale and `--v3-max-w` (1180 px). The reference's 76 px and 64 px headings become fluid `clamp()` values defined in `packages/tokens`.

---

## 6. Assumptions ledger

Each assumption is checked in the phase shown, and the ledger is carried forward in every PR.

| ID   | Assumption                                                                                                                                      | Check in phase |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| A-01 | `turbo-ignore` and Turborepo work with pnpm 12 and Node 24.                                                                                     | 2              |
| A-02 | Vercel CLI `vercel build` honours the project's Root Directory when run from the repo root.                                                     | 2              |
| A-03 | `next/font/google` and `next/og` resolve fonts from a workspace package.                                                                        | 3              |
| A-04 | `globalNotFound` and `typedRoutes` work with `turbopack.root` set to the repo root.                                                             | 2              |
| A-05 | Cal.com supports tagging a booking with metadata or UTM parameters through the embed (BOOK-04).                                                 | 6              |
| A-06 | `@calcom/embed-react` (or `embed.js`) can be loaded on demand without a global script at page load.                                             | 6              |
| A-07 | The Cal.com origins needed are `https://app.cal.com` and `https://cal.com` (to be read from the docs).                                          | 6              |
| A-08 | The MCP TypeScript SDK or Vercel's MCP adapter runs on Fluid Compute with Next.js 16.4.                                                         | 10             |
| A-09 | The MCP Inspector CLI can run headless in CI against a local `next start`.                                                                      | 10             |
| A-10 | Lighthouse Performance ≥ 95 is reachable on mobile for the landing page with Sentry lazy-loaded.                                                | 8              |
| A-11 | No other app or tool reads the `preferred-locale` cookie.                                                                                       | 3              |
| A-12 | `next-themes` 0.4 reads `localStorage.theme` in its inline script after a `<head>` script has run, so the bridge in D-03 works without a flash. | 3              |

### Results

- **A-05 (phase 6): holds.** The embed config takes `metadata[key]` values, which Cal.com stores on the booking and sends in webhooks, and the five standard UTM parameters, which it stores on the booking for the host to see ([prefill](https://cal.com/help/embedding/prefill-booking-form-embed), [UTM in embeds](https://cal.com/help/embedding/utm-tracking-embed)). Both are used (ADR-0009).
- **A-06 (phase 6): holds, with `embed.js`.** The docs do not cover loading the script on demand. Read from the live script on 2026-12-07: it reads queued instructions from `window.Cal.q` and supports a `modal` instruction, which the docs do not list. `lib/cal.ts` queues them on the first click; `@calcom/embed-react` is not used.
- **A-07 (phase 6): partly.** The docs name no CSP origins. The live embed loads its script from `https://app.cal.com` and frames the booking page from `https://app.cal.com`, even with `init` origin `https://cal.com`. It makes no fetch calls of its own. The CSP adds `https://app.cal.com` to `script-src` and `frame-src` only; `https://cal.com` is not needed.

---

## 7. Verification

### 7.1 opa.so regression checks

Added at the start of phase 2, before the move:

- **Screenshots**: the existing visual suite (home and CV) extended to one policy page and the 404, in EN, light and dark, at 360 px and 1280 px. Today's tolerances and the existing snapshot workflow. Intended changes are shown in the PR and the baselines updated there (D-08).
- **Response snapshots**: status, headers (minus `date`, `age`, `x-vercel-*`, ETags) and bodies of `/`, `/en`, `/cv`, a probe path, `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/.well-known/mcp.json`, `/api/profile/{en,es}` and `/api/content/en/about`.
- **Existing suites**: unit, E2E, a11y, Lighthouse, all unchanged.

### 7.2 Consulting CI

As listed in the brief, CI items 1–8, mapped to tasks in [tasks.md](./tasks.md). Lighthouse targets for `/en`, `/es` and `/en/rates`: Performance ≥ 95, Accessibility = 100, Best Practices ≥ 95, SEO ≥ 95 (not on `/en/rates`).

---

## 8. Out of scope (opened as issues labelled `next`)

- Contact form
- Blog and case-study pages
- Health Check self-assessment form
- Per-client rate card links
- Cal.com → Linear booking webhook (needs a Linear API key and a Cal.com webhook secret as Vercel environment variables)
- Health Check self-assessment and `ax-scan` MCP tools
