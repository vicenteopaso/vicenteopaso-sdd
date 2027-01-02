<!-- CI -->
<div align="center">
  <a href="https://github.com/vicenteopaso/vicenteopaso-sdd/actions/workflows/ci.yml"><img src="https://github.com/vicenteopaso/vicenteopaso-sdd/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status" /></a>
  <a href="https://github.com/vicenteopaso/vicenteopaso-sdd/actions/workflows/coverage.yml"><img src="https://github.com/vicenteopaso/vicenteopaso-sdd/actions/workflows/coverage.yml/badge.svg?branch=main" alt="Code Coverage status" /></a>
  <a href="https://github.com/vicenteopaso/vicenteopaso-sdd/actions/workflows/lighthouse-ci.yml"><img src="https://github.com/vicenteopaso/vicenteopaso-sdd/actions/workflows/lighthouse-ci.yml/badge.svg?branch=main" alt="Lighthouse CI status" /></a>
  <a href="https://github.com/vicenteopaso/vicenteopaso-sdd/actions/workflows/accessibility.yml"><img src="https://github.com/vicenteopaso/vicenteopaso-sdd/actions/workflows/accessibility.yml/badge.svg?branch=main" alt="Accessibility status" /></a>
  <a href="https://github.com/vicenteopaso/vicenteopaso-sdd/actions/workflows/security-audit.yml"><img src="https://github.com/vicenteopaso/vicenteopaso-sdd/actions/workflows/security-audit.yml/badge.svg?branch=main" alt="Security Audit status" /></a>
  <a href="https://github.com/vicenteopaso/vicenteopaso-sdd/actions/workflows/codeql.yml"><img src="https://github.com/vicenteopaso/vicenteopaso-sdd/actions/workflows/codeql.yml/badge.svg?branch=main" alt="CodeQL status" /></a>
  <a href="https://github.com/vicenteopaso/vicenteopaso-sdd/actions/workflows/dependabot/dependabot-updates"><img src="https://github.com/vicenteopaso/vicenteopaso-sdd/actions/workflows/dependabot/dependabot-updates/badge.svg?branch=main" alt="Dependabot Updates status" /></a>
  <a href="https://github.com/vicenteopaso/vicenteopaso-sdd/actions/workflows/vercel.yml"><img src="https://github.com/vicenteopaso/vicenteopaso-sdd/actions/workflows/vercel.yml/badge.svg?branch=main" alt="Vercel deploy status" /></a>
</div>
<br />
<img src="./apps/opa-so/test/visual/pages/homepage-readme.visual.spec.ts-snapshots/homepage-readme-dark-linux.png" alt="Opa.so homepage in dark mode" />
<br />

# Opa.so

This repo is a pnpm + Turborepo monorepo with two Next.js App Router sites that share design tokens, UI, preferences and identity:

- **[opa.so](https://opa.so)** (`apps/opa-so`) – my personal site and CV. A content-first Home page and a structured CV from markdown/JSON content, plus a spam‑protected contact flow using Cloudflare Turnstile and Formspree.
- **[consulting.opa.so](https://consulting.opa.so)** (`apps/consulting`) – my consulting landing page, a due diligence page for investors and an unlisted rate card, with Cal.com booking, in English and Spanish. Its content is typed TypeScript modules ([ADR-0010](./docs/adr/0010-consulting-content-as-typed-modules.md)); it needs no environment variables. See its [spec](./docs/specs/consulting-opa-so/spec.md), [plan](./docs/specs/consulting-opa-so/plan.md) and [packages spec](./docs/specs/consulting-packages/spec.md).

A theme, High Contrast mode or language chosen on one site carries over to the other ([ADR-0006](./docs/adr/0006-shared-preference-cookies-next-themes-bridge.md)).

The project is optimized for readability, accessibility, and maintainability, with a focus on composable UI, modern tooling, and strong Developer Experience.

---

## System Design & Development (SDD)

- **Supreme rules**: See `./docs/CONSTITUTION.md` for the immutable governance invariants and conflict-resolution precedence.
- The machine-readable System Design & Development Spec lives at `./sdd.yaml` and is the authoritative source of truth for principles, boundaries, and CI expectations **within the constraints of the Constitution**.
- Documentation-first: propose changes by updating the SDD (`sdd.yaml`) and relevant docs before (or alongside) code.
- Solution-agnostic: architecture principles and governance in the SDD apply regardless of specific frameworks or libraries; the tech stack described below reflects the current implementation, not a mandate.
- PRs that change architecture or cross-cutting behavior should update `sdd.yaml` and relevant docs.

## Tech stack

<!-- Stack -->

[![Vercel](https://img.shields.io/website?url=https%3A%2F%2Fopa.so&label=vercel)](https://opa.so)
![Node](https://img.shields.io/badge/Node-%3E%3D24%20%3C25-43853D?logo=node.js&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)
![TS](https://img.shields.io/badge/TS-3178C6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwind-css&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-4B32C3?logo=eslint&logoColor=white)
![Prettier](https://img.shields.io/badge/Prettier-F7B93E?logo=prettier&logoColor=000)
![pnpm](https://img.shields.io/badge/pnpm-4B3F72?logo=pnpm&logoColor=white)

- **Monorepo**: pnpm workspaces + Turborepo; shared `@opaso/*` packages ([ADR-0005](./docs/adr/0005-monorepo-pnpm-workspaces-turborepo.md))
- **Framework**: Next.js (App Router, `app/` directory, typed routes), one app per site
- **Language**: TypeScript, React 19
- **Styling**: Tailwind CSS v4; every colour, font and spacing value comes from `@opaso/tokens` ([ADR-0007](./docs/adr/0007-one-token-source-no-colour-literals.md))
- **UI components**: hand-built React components on native elements (no third-party widget library)
- **Theming**: `next-themes` for light/dark mode, bridged to shared preference cookies by `@opaso/preferences`; High Contrast mode on every page ([ADR-0003](./docs/adr/0003-high-contrast-mode-conforming-alternate.md))
- **Content (opa.so)**:
  - Markdown files organized by locale (`content/en/`, `content/es/`)
  - About page: `content/[locale]/about.md`
  - CV page: `content/[locale]/cv.md` (markdown + JSON)
  - Pages read content from the filesystem at build time via `fs` + `gray-matter`; `lib/content.ts` validates frontmatter (name/title/slug required) with Zod
  - Shared ReactMarkdown components config in `lib/markdown-components.tsx` for consistent typography on policy/governance docs
- **Content (consulting.opa.so)**: zod-validated TypeScript modules in `apps/consulting/content/` (copy per locale, one `pricing.ts` for every price)
- **Booking (consulting.opa.so)**: Cal.com, loaded only on click ([ADR-0009](./docs/adr/0009-cal-com-booking-as-click-loaded-popup.md))
- **Forms / backend (opa.so)**:
  - Cloudflare Turnstile for bot protection
  - Next.js Route Handler (`app/api/contact/route.ts`) for contact form
  - Formspree as the actual email backend
- **Tooling**:
  - ESLint (Next.js, TypeScript, JSX a11y, Prettier)
  - Prettier
  - Vitest (unit tests, jsdom)
  - Playwright (end‑to‑end tests)
  - Husky + lint-staged (pre‑commit checks)
  - TypeScript strict typechecking

---

## AI Governance

This project embraces **AI-first development with strong guardrails**.

All AI-generated changes MUST comply with `./docs/CONSTITUTION.md` and `./sdd.yaml`. If a request conflicts with the Constitution, the assistant must explain the conflict and refuse.

AI tools (GitHub Copilot, Cursor) accelerate development while comprehensive documentation and automated checks ensure quality, security, and maintainability.

### How AI-Assisted Development Works

- **Documentation-First**: AI tools reference comprehensive governance documents (`sdd.yaml`, `docs/ENGINEERING_STANDARDS.md`, `docs/ARCHITECTURE.md`) to understand intent, patterns, and constraints.
- **Quality Gates**: All AI-generated code must pass the same rigorous CI checks as human-written code: linting, type checking, unit tests (per-app coverage thresholds, never below 90%), E2E tests, accessibility audits, security scans, and Lighthouse performance budgets.
- **Security Constraints**: AI cannot bypass security controls (Turnstile verification, rate limiting, input validation, safe HTML rendering) or introduce vulnerabilities. All changes are scanned by CodeQL and dependency audits.
- **Human Oversight**: Architectural decisions remain human-driven. Security-sensitive changes require manual review. AI suggestions are validated against documented patterns.

### Governance Documentation

- **[docs/AI_GUARDRAILS.md](./docs/AI_GUARDRAILS.md)** — Constraints, safety measures, and mandatory quality gates for AI-assisted development
- **[docs/FORBIDDEN_PATTERNS.md](./docs/FORBIDDEN_PATTERNS.md)** — Anti-patterns and prohibited changes (security, accessibility, architecture)
- **[docs/REVIEW_CHECKLIST.md](./docs/REVIEW_CHECKLIST.md)** — Pre-merge validation checklist for all changes (AI or human)
- **[packages/legal/content/en/technical-governance.md](./packages/legal/content/en/technical-governance.md)** — How documentation-first engineering enables AI assistance

### Contributing Safely

When contributing to this repo (as a human or AI):

1. **Read the governance docs** — Understand constraints, patterns, and quality expectations
2. **Follow the review checklist** — Validate your changes before opening a PR
3. **Respect security boundaries** — Never bypass spam protection, rate limiting, or input validation
4. **Maintain accessibility** — WCAG 2.1 AA is a minimum, not optional
5. **Keep CI green** — All automated checks must pass; fix failures, don't disable checks
6. **Update documentation** — Keep docs in sync with code changes

**Escalation**: Security issues should be reported privately via GitHub Security Advisories. For questions, open a discussion or issue.

---

## Project structure

The repository is a pnpm workspace run by Turborepo ([ADR-0005](./docs/adr/0005-monorepo-pnpm-workspaces-turborepo.md)):

- `apps/opa-so/` – the opa.so Next.js app (detailed below).
- `apps/consulting/` – the consulting.opa.so Next.js app (detailed below).
- `packages/` – shared code, imported by `@opaso/*` name only; which package may import which is enforced by the `opaso/workspace-boundaries` ESLint rule:
  - `config/` – `@opaso/config`: shared ESLint (including the workspace-boundaries and no-colour-literals rules), TypeScript, Vitest, Playwright and Lighthouse bases, the security-header base, and the CI docs-only change detector.
  - `tokens/` – `@opaso/tokens`: the only source of colour, font, size and spacing values.
  - `ui/` – `@opaso/ui`: header shell, footer, `ThemeProvider`, `LocaleProvider`, theme, High Contrast and language toggles, section marker, contents index, stat strip, the markdown renderer (`@opaso/ui/markdown`), the DM Sans font files, and shared CSS.
  - `i18n/` – `@opaso/i18n`: locales, Accept-Language negotiation, the locale redirect decision and hreflang helpers.
  - `preferences/` – `@opaso/preferences`: shared theme, contrast and language cookies and the before-paint init script.
  - `identity/` – `@opaso/identity`: name, email, profile and site URLs.
  - `legal/` – `@opaso/legal`: the privacy, cookie, accessibility and technical-governance pages (EN and ES markdown) and their loader. Both sites render them on their own domain.
- `tests/cross-site/` – Playwright suite that runs both production builds and checks that preferences carry across sites.
- `scripts/` – repository scripts: `scan-secrets.mjs`, `check-version-sync.mjs`, `check-pr-tests.mjs`, `clean-local.mjs`.
- `docs/` – governance and guides; `docs/adr/` (decisions), `docs/specs/` (feature specs, plans and tasks), `docs/design-reference/` (design references).
- `turbo.json`, `pnpm-workspace.yaml`, `knip.jsonc`, `.prettierrc`, `.husky/`, `.github/`, `sdd.yaml` – workspace-wide tooling and governance.

### `apps/opa-so/`

- `app/`
  - `global-not-found.tsx` – Localized 404 for unmatched URLs (see ADR-0004).
  - `sitemap.ts`, `robots.ts` – Generated `/sitemap.xml` (with hreflang) and `/robots.txt`.
  - `[lang]/` – Locale-specific routes (e.g., `/en/`, `/es/`)
    - `layout.tsx` – Root layout: `<html lang>`, fonts, providers, nav/footer, WebSite JSON-LD.
    - `page.tsx` – Home route for each locale. Reads `content/[locale]/about.md` and renders it via `react-markdown` configured with `introComponents`/`aboutPageComponents` from `lib/markdown-components.tsx`, plus a profile card, intro section, rotating impact cards, social links, and a contact section.
    - `cv/page.tsx` – Reads `content/[locale]/cv.md`, parses the JSON CV body, and renders experience, skills, education, languages, interests, publications, and references.
    - `cookie-policy/page.tsx` – Markdown‑backed cookie policy page rendered with shared `markdownComponents`.
    - `privacy-policy/page.tsx` – Markdown‑backed privacy policy page rendered with shared `markdownComponents`.
    - `accessibility/page.tsx` – Accessibility statement page.
    - `tech-stack/page.tsx` – Technical stack documentation page.
    - `technical-governance/page.tsx` – Technical governance documentation page.
    - `articles/`, `found-luggage/`, `lost-luggage/` – Articles, and the found-luggage page (`/lost-luggage` redirects to it).
  - `components/`
    - `BrutalistNav.tsx` – Primary v3 navigation: logo, nav links, High Contrast toggle, locale toggle, theme toggle.
    - `BrutalistFooter.tsx` – Primary v3 footer with locale-prefixed policy links.
    - `V3ContactForm.tsx` – Inline contact form (homepage `#contact` section); loads Turnstile on first interaction.
    - `CvRefCard.tsx` / `CvRefsGrid` – CV references 2-column grid with hover-expand overlay.
    - `ContentPageShell.tsx` – Shared wrapper for markdown-backed content pages.
    - `ErrorBoundary.tsx`, `GlobalErrorHandler.tsx` – Client error capture routed through `lib/error-logging.ts`.
    - `JsonLd.tsx` – Server-rendered JSON-LD script.
    - `AnalyticsWrapper.tsx` – Vercel Analytics + Speed Insights (skipped under Playwright).
    - `WebMcpInit.tsx` – Registers read-only WebMCP tools for in-browser agents.
    - `FoundLuggageNotifier.tsx` – Fires the found-luggage page visit notification.
    - `icons.tsx` – SVG icon primitives.
    - The High Contrast toggle, theme and locale providers come from `@opaso/ui`.

  - `api/contact/route.ts` – Validates and forwards contact form submissions (Turnstile verification + Formspree).
  - `api/content/[[...parts]]/route.ts` – Serves localized markdown content as JSON `{ title, body }` for tooling and agents.
  - `api/profile/` – Profile API for agents (see [docs/PROFILE_API.md](./docs/PROFILE_API.md)).
  - `api/found-luggage-notify/route.ts` – Sends the found-luggage visit alert (Telegram).

- `content/`
  - `en/` – English content (source of truth)
    - `about.md` – Frontmatter + markdown body for the Home page.
    - `cv.md` – Frontmatter + JSON object in the markdown body for the CV.
    - `cookie-policy.md` – Markdown source for the cookie policy.
    - `privacy-policy.md` – Markdown source for the privacy policy.
    - `tech-stack.md` – Markdown source for the tech stack page.
    - `accessibility.md` – Markdown source for the accessibility statement.
    - `technical-governance.md` – Markdown source for the technical governance page.
  - `es/` – Spanish translations (auto-generated via DeepL)
    - Mirror structure of `en/` directory
- `i18n/` – UI string dictionaries for internationalization
  - `en/ui.json` – English UI strings
  - `es/ui.json` – Spanish UI strings (auto-generated via DeepL)
- `lib/` – Shared utilities and services
  - `i18n/` – Internationalization utilities (locale detection, translation loading)
  - `seo.ts` – SEO configuration and metadata helpers
  - `error-logging.ts` – Centralized error logging with Sentry
  - `markdown-components.tsx` – Shared ReactMarkdown component mappings
  - `rate-limit.ts` – In-memory rate limiting for API routes
  - `consulting-redirects.mjs` – Permanent redirects from opa.so's old consulting paths to consulting.opa.so
- `styles/globals.css` – Tailwind CSS v4 setup, design tokens, global typography, layout utilities.
- `scripts/`
  - `audit-a11y.mjs` – Lightweight, non-blocking accessibility audit (run via the `accessibility.yml` workflow).
  - `validate-links.mjs` – Validates internal markdown links against known app routes (run in the main `ci.yml` workflow).
- Config:
  - `next.config.mjs` – Next.js config (Sentry wrapping when configured).
  - `tsconfig.json` – Extends `@opaso/config/tsconfig/nextjs.json`, with path mapping for `@/*`.
  - `eslint.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `lighthouserc.js` – the shared `@opaso/config` bases plus opa.so's own exceptions.
  - `vercel.json` – Turns off Vercel Git deployments.

### `apps/consulting/`

- `app/`
  - `[lang]/page.tsx` – Landing page (`/en`, `/es`): practices, engagements with "from" prices, track record, FAQ and booking.
  - `[lang]/rates/page.tsx` – Rate card (`/en/rates`, `/es/rates`): unlisted and `noindex`, not secret ([ADR-0008](./docs/adr/0008-rate-card-is-unlisted-not-secret.md)).
  - `[lang]/opengraph-image.tsx`, `[lang]/rates/opengraph-image.tsx` – OG images per locale.
  - `global-not-found.tsx`, `sitemap.ts`, `robots.ts`, `llms.txt/route.ts` – 404, sitemap (landing page only), robots and `/llms.txt`.
  - `components/` – `ConsultingHeader`, `ConsultingFooter`, `BookingLink` (Cal.com popup on click), `landing/LandingPage`, `rates/RateCard`, `SpeedInsightsWrapper`.
- `content/` – typed, zod-validated content ([ADR-0010](./docs/adr/0010-consulting-content-as-typed-modules.md)):
  - `pricing.ts` – Every engagement and price, per tier and currency; the partner rate switch.
  - `site.ts` – Cal.com booking links and the fallback email.
  - `en/`, `es/` – `home.ts`, `rates.ts`, `shared.ts`: copy per locale (Spanish written by hand, not DeepL).
  - `schema.ts`, `index.ts` – Schemas, cross-checks and the views pages render.
- `lib/` – Cal.com loader, i18n, JSON-LD, metadata, OG image, `llms.txt` builder.
- `styles/` – `globals.css`, `landing.css`, `rates.css`.
- `proxy.ts` – Locale redirects and shared preference cookies.
- Config: `next.config.mjs` (security headers), `tsconfig.json`, `eslint.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `lighthouserc.js`, `vercel.json` (Git deployments off).

> Note: content pages that read locale-specific markdown from `content/[locale]/` (e.g., `cv/page.tsx` and the policy/governance pages) load files at build time via `lib/content.ts`’s `loadContentPage()`, which validates frontmatter with Zod. There is no content-layer build step — `content/*.md` is read directly.

---

## Getting started

> For contribution-specific details (pnpm usage, common commands, and workflow expectations), see `CONTRIBUTING.md`.

### Prerequisites

- Node.js 24 (`.nvmrc`; `engines` allows `>=24 <25`)
- pnpm, the version pinned in `package.json` (`packageManager`), via Corepack: `corepack enable`

### Installation

```bash
pnpm install
```

Run every command from the repository root. Root scripts run the matching Turborepo task in every workspace; to target one app, use `pnpm --filter opa-so <script>` or `pnpm --filter consulting <script>`.

### Running the dev server

```bash
pnpm dev
```

This starts both apps:

| App               | URL                     | Only this app                  |
| ----------------- | ----------------------- | ------------------------------ |
| opa.so            | `http://localhost:3000` | `pnpm --filter opa-so dev`     |
| consulting.opa.so | `http://localhost:3200` | `pnpm --filter consulting dev` |

opa.so's main routes are:

- `/` or `/en` – English About page (markdown‑driven, default locale)
- `/es` – Spanish About page (auto-translated)
- `/en/cv` – English CV page (JSON-driven)
- `/es/cv` – Spanish CV page (auto-translated)
- `/en/cookie-policy` – English cookie policy page
- `/es/cookie-policy` – Spanish cookie policy page
- `/en/privacy-policy` – English privacy policy page
- `/es/privacy-policy` – Spanish privacy policy page
- `/en/accessibility` – English accessibility statement
- `/es/accessibility` – Spanish accessibility statement
- `/en/tech-stack` – English tech stack documentation
- `/es/tech-stack` – Spanish tech stack documentation
- `/en/technical-governance` – English technical governance documentation
- `/es/technical-governance` – Spanish technical governance documentation
- `/api/contact` – Contact form API route
- `/api/content/[lang]/[slug]` – Localized content API for markdown (pages are server-side rendered; API remains for tooling/AI)

consulting.opa.so's routes are:

- `/` – Redirects to `/en` or `/es` (shared language cookie, then `Accept-Language`)
- `/en`, `/es` – Landing page
- `/en/rates`, `/es/rates` – Rate card (unlisted, `noindex`)
- `/llms.txt`, `/sitemap.xml`, `/robots.txt`

### Environment Variables & Security

**⚠️ Never commit secrets to the repository.**

This project uses environment variables for all sensitive configuration. Each app keeps its own: see `apps/opa-so/.env.example` for the complete list. consulting.opa.so needs none (`apps/consulting/.env.example` says so). See [docs/CONFIGURATION.md](./docs/CONFIGURATION.md).

**Setup for local development:**

```bash
# Copy the example file next to the app
cp apps/opa-so/.env.example apps/opa-so/.env.local

# Edit apps/opa-so/.env.local with your actual keys
# .env.local is in .gitignore and will not be committed
```

**Required variables for full functionality (opa.so):**

- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` – Cloudflare Turnstile public key (contact form)
- `TURNSTILE_SECRET_KEY` – Cloudflare Turnstile secret key (server-side verification)
- `NEXT_PUBLIC_FORMSPREE_KEY` – Formspree form ID

**Optional variables:**

- `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN` – Sentry error tracking
- `DEEPL_API_KEY` – DeepL API for translations

**For production deployment (Vercel):**

Add environment variables in your Vercel project settings under "Environment Variables". They are encrypted at rest and injected at build/runtime.

**Security scanning:**

The project includes automated secrets scanning to prevent accidental commits:

```bash
# Scan all tracked files for potential secrets
pnpm audit:secrets

# Scan only changed files
node scripts/scan-secrets.mjs --changed
```

The CI pipeline automatically scans for secrets on every pull request and will fail if any are detected.

**Best practices:**

- ✅ Use `process.env.VARIABLE_NAME` in code
- ✅ Use `NEXT_PUBLIC_*` prefix only for client-side variables (they become public in the bundle)
- ✅ Keep server-side secrets (no prefix) in API routes and server components only
- ❌ Never hard-code API keys, tokens, or credentials
- ❌ Never commit `.env.local` or files with real secrets

See **[docs/SECURITY_POLICY.md](./docs/SECURITY_POLICY.md)** for comprehensive security guidance.

---

## SEO and sitemaps

In each app, `/sitemap.xml` and `/robots.txt` are generated at build time by `app/sitemap.ts` and `app/robots.ts`. opa.so's sitemap lists every path in `INDEXABLE_PATHS` (`lib/seo.ts`) for each locale, with hreflang alternates; consulting.opa.so's lists the landing page and the due diligence page, never the rate card. Every page also emits a canonical URL and hreflang links. See [docs/SEO_GUIDE.md](./docs/SEO_GUIDE.md).

---

## Editing content

This section covers opa.so. consulting.opa.so's copy and prices live in `apps/consulting/content/` as TypeScript; see [ADR-0010](./docs/adr/0010-consulting-content-as-typed-modules.md). A price changes in `pricing.ts` only.

opa.so's content files are organized by locale in `content/en/` (English source) and `content/es/` (Spanish translations). Spanish content is auto-generated via DeepL when English content changes.

### About page (`/en`, `/es`)

- Source files: `content/en/about.md`, `content/es/about.md`
- Frontmatter fields:
  - `name` – Display name
  - `title` – Used for metadata / page title
  - `slug` – Should be `about`
  - `tagline` – One‑line descriptor used in the profile card
  - `initials` – Used for avatar fallback
- Body structure:
  - The markdown body is split into sections using horizontal rules (`---`).
  - The first section is treated as an **Introduction**:
    - An optional `### Introduction` heading is stripped.
    - The remaining copy is rendered with larger, cardless typography.
  - Remaining sections are rendered as:
    - Standard markdown sections with `react-markdown` and the shared `aboutPageComponents` mapping from `lib/markdown-components.tsx` (headings, lists, links, inline code, separators).
    - A special **Impact Cards** section, when a section starts with `### Impact Cards`:
      - Individual cards are separated by `***` lines.
      - Each card block is rendered by `ImpactCards` as a rotating impact card on the About page.

### CV page (`/en/cv`, `/es/cv`)

- Source files (per locale):
  - Frontmatter: `content/[locale]/cv.md` (e.g., `content/en/cv.md`, `content/es/cv.md`)
  - Structured data: `content/[locale]/cv.json` (e.g., `content/en/cv.json`, `content/es/cv.json`)
- Frontmatter fields in `cv.md`:
  - `name`, `title`, `slug: cv`, optional `tagline`
- `cv.json` contains a **single JSON object**, parsed at build time into a `CvJson` structure. Key fields include:
  - `basics` – Name, label, summary, highlights (with optional titles and HTML content).
  - `work` – Companies, locations, positions, date ranges, highlights, and skills.
  - `education`, `skills`, `languages`, `interests`, `publications`, `references`.

- `cv.json` is validated against the Zod schema in `lib/cv.ts`, which accepts plain text only and rejects HTML markup in every text field. Reference paragraphs and highlights render as React elements, so the CV never injects HTML.

If the JSON is invalid or missing, the CV page will:

- Render a fallback message.
- Show an error prompting you to fix the CV JSON in the appropriate locale JSON file (`content/en/cv.json` or `content/es/cv.json`).

---

## Internationalization (i18n)

opa.so includes automated translation support using DeepL to generate Spanish translations from English source content. consulting.opa.so's Spanish is written by hand in `apps/consulting/content/es/`.

### Directory structure

The i18n directory structure is provided by the base i18n infrastructure (paths inside `apps/opa-so/`):

- `content/en/` – English source content files (markdown)
- `content/es/` – Spanish translations (auto-generated by DeepL workflow)
- `i18n/en/ui.json` – English UI strings dictionary
- `i18n/es/ui.json` – Spanish UI strings (auto-generated by DeepL workflow)

### Translation workflow

The translation workflow is automated via GitHub Actions and only runs when English content changes:

1. **Manual translation** (for testing locally):

   ```bash
   DEEPL_API_KEY=your-api-key pnpm translate
   ```

2. **Translation workflow** (CI, `translate.yml`):
   - Run manually (**Actions** → **DeepL Translation**); it detects English changes against a base ref you choose.
   - The workflow runs `apps/opa-so/scripts/translate.mjs` (`pnpm translate`) to generate Spanish translations.
   - Translated files are committed back to the repository when the `commit` option is on.

### Translation script behavior

The translation script (`apps/opa-so/scripts/translate.mjs`):

- Only translates new or changed content (uses content hashing for change detection).
- Translates markdown/MDX files from `content/en/` to `content/es/`.
- Translates UI strings from `i18n/en/ui.json` to `i18n/es/ui.json`.
- Preserves existing translations to minimize API calls.
- Includes rate limiting to respect DeepL API quotas.

### Required environment variables

To use the translation feature:

- `DEEPL_API_KEY` – Your DeepL API authentication key (required for translation).

This key must be added as a GitHub secret for the automated workflow to function.

### i18n Routing Implementation

The application implements localized routes using Next.js App Router's dynamic segments:

- Routes are organized under `app/[lang]/` for locale-specific pages
- Supported locales: `en` (English), `es` (Spanish)
- Default locale: English (`en`)
- Locale detection and validation via `lib/i18n/`
- UI strings localized via dictionaries in `i18n/[locale]/ui.json`
- Content localized via markdown files in `content/[locale]/`

The translation infrastructure provides full i18n support with automated DeepL translations for Spanish content.

---

## Contact flow

opa.so's contact form (`app/components/V3ContactForm.tsx`, the homepage `#contact` section) posts to `app/api/contact/route.ts`, which:

- Validates the payload with zod and drops honeypot submissions.
- Rate-limits per client IP (`lib/rate-limit.ts`): a `429` with `Retry-After`, and no call to external services.
- Verifies the Cloudflare Turnstile token server-side (the widget loads on first interaction with the form).
- Forwards the message to Formspree and returns generic error messages only.

It needs `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` and `NEXT_PUBLIC_FORMSPREE_KEY`. See [docs/CONTACT_FLOW.md](./docs/CONTACT_FLOW.md) for the full flow.

consulting.opa.so has no form: visitors book through Cal.com or email.

---

## Scripts

All scripts are defined in `package.json` and intended to be run via pnpm.

### Core scripts

```bash
# Dev servers for both apps (opa.so on 3000, consulting.opa.so on 3200)
pnpm dev

# Production build of every app and package
pnpm build

# Start opa.so's production server (after `pnpm build`)
pnpm start

# Start consulting.opa.so's production server (after `pnpm build`)
pnpm --filter consulting start
```

The sitemaps are built with each app (`app/sitemap.ts`); there is no separate sitemap step.

### Composite scripts

These are designed for common developer workflows.

```bash
# Full local reset: wipes environment (node_modules, caches) and rebuilds
pnpm reset

# Full local verification: runs everything needed to guarantee correctness (mirrors CI)
pnpm verify
```

- **`reset`** — Cleans build artifacts, caches, and common macOS/iCloud junk files (for example duplicate generated files like `next-env.d 2.ts`), reinstalls dependencies, and rebuilds the project. Use after upgrading dependencies, switching branches with lockfile changes, or when the environment is in an inconsistent state.
- **`verify`** — Runs the full verification pipeline, in every workspace: install → lint → format → typecheck → deadcode → audit:secrets → validate:links → test → build → test:e2e → test:a11y → coverage. Use before pushing changes to ensure local correctness matches CI expectations. Requires Playwright browsers to be installed (`npx playwright install --with-deps`).

### Linting & formatting

```bash
# Lint TypeScript/JavaScript
pnpm lint

# Lint and auto-fix
pnpm lint:fix

# Check formatting with Prettier
pnpm format

# Auto-fix formatting
pnpm format:fix
```

### Quality checks

```bash
# Validate internal markdown links against known app routes
pnpm validate:links

# Run accessibility audit
pnpm audit:a11y

# Scan for potential secrets in code
pnpm audit:secrets

# Run security audit (high+ vulnerabilities)
pnpm audit:security

# Losslessly recompress PNGs in public/ (pixel-identical; also runs on staged
# PNGs in the pre-commit hook). images:check reports without writing.
pnpm images:optimize
pnpm images:check

# Find unused files, exports and dependencies (knip)
pnpm deadcode

# Lighthouse runs in CI only (lighthouse-ci.yml). This prints how to test
# locally instead: run `pnpm dev`, open Chrome DevTools → Lighthouse tab
pnpm --filter opa-so audit:lighthouse
```

### Type checking

```bash
pnpm typecheck
```

### Testing

```bash
# Unit tests (Vitest, jsdom), every workspace
pnpm test

# Watch mode for one app's unit tests
pnpm --filter opa-so test:watch

# End-to-end tests (Playwright), both apps in turn
pnpm test:e2e

# opa.so's end-to-end tests with the Playwright UI
pnpm --filter opa-so test:e2e:ui

# Accessibility tests (axe, Playwright)
pnpm test:a11y

# Cross-site suite: both production builds, shared preferences
pnpm turbo run test:cross-site

# Visual regression tests
pnpm test:visual

# Update visual regression baselines
pnpm test:visual:update

# Generate unit test coverage reports
pnpm coverage
```

Coverage reports are written to each workspace's `coverage/` folder and enforced with minimum thresholds in each `vitest.config.ts`. The shared base (`packages/config/vitest.mjs`) never allows less than 90%; today:

| Workspace         | Lines | Statements | Branches | Functions |
| ----------------- | ----- | ---------- | -------- | --------- |
| opa.so            | 98%   | 98%        | 93%      | 98%       |
| consulting.opa.so | 100%  | 99%        | 100%     | 99%       |

Some low-level infrastructure and static content wrappers are intentionally excluded from opa.so's coverage (see `apps/opa-so/vitest.config.ts`), including:

- Build artifacts, scripts, and config files.
- Static content pages for cookie policy, privacy policy, and tech stack (`app/api/content/**`, `app/cookie-policy/**`, `app/privacy-policy/**`).
- Visual-only components such as `ImpactCards` where behavior is also validated via higher-level tests.

Playwright starts each app's production server itself: it builds and serves opa.so on port 3100 and consulting.opa.so on port 3200, so the suites don't collide with `pnpm dev`. To reuse a build, set `PLAYWRIGHT_WEB_SERVER_COMMAND` (for example `pnpm start --port 3100`). Install Playwright browsers at least once:

```bash
npx playwright install --with-deps
```

### Maintenance

```bash
# Clean local artifacts (.next, .turbo, .vercel, coverage, node_modules, etc.)
pnpm clean
```

---

## Linting, formatting, and git hooks

- **ESLint**:
  - Extends `next/core-web-vitals`, `plugin:@typescript-eslint/recommended`, `plugin:jsx-a11y/recommended`, `prettier`.
  - Enforces `@typescript-eslint/consistent-type-imports` (use `import type` for types).
  - **Import ordering**: Uses `eslint-plugin-simple-import-sort` to enforce consistent import/export order (auto-fixable with `pnpm lint:fix`).
  - **Security checks**: Uses `eslint-plugin-security` to detect common security issues:
    - Detects unsafe regex, eval usage, insecure buffer operations, and other security anti-patterns.
    - Some rules tuned to avoid noise (e.g., `detect-object-injection` and `detect-non-literal-fs-filename` are disabled).
    - Script and config files have relaxed security rules to allow necessary filesystem and child process operations.
  - **AI Guardrails**: Strict rules to ensure safe AI-assisted development:
    - **Type safety**: `@typescript-eslint/no-explicit-any` bans `any` types (use `unknown` with type guards instead).
    - **Event handlers**: `@typescript-eslint/no-misused-promises` prevents unhandled promise rejections in React event handlers.
    - **Logging**: `no-console` disallows direct console usage in production code (use `lib/error-logging.ts` instead).
    - **DOM access**: `no-restricted-globals` prevents direct `document`/`window` access in React components (use refs or state).
    - **Pattern bans**: `no-restricted-syntax` prevents `as any` casts and `any` type references.
    - **Overrides**: Test files, scripts, API routes, and specific components have pragmatic exceptions where needed.
    - See [`docs/AI_GUARDRAILS.md`](./docs/AI_GUARDRAILS.md) and [`docs/FORBIDDEN_PATTERNS.md`](./docs/FORBIDDEN_PATTERNS.md) for detailed documentation.
- **Prettier**:
  - Used for `.ts`, `.tsx`, `.js`, `.jsx`, `.md`, `.mdx`, `.json`, `.css`.
- **lint-staged**:
  - On staged TypeScript/JavaScript files:
    - Runs ESLint with `--max-warnings=0`.
    - Runs Prettier (`--write`).
  - On staged markdown/JSON/CSS:
    - Runs Prettier (`--write`).
- **Husky**:
  - Pre‑commit hook runs `pnpm lint-staged`, so commits must pass linting/formatting.

---

## CI & automation

GitHub Actions workflows in `.github/workflows/` include:

- **Documentation-only PRs** skip the build and test jobs (Build & Verify, AI Guardrails, Coverage Report, Performance Audit, A11y Audit, Vercel preview). A `Changes` job decides, using `packages/config/ci/changes.mjs`; a skipped job counts as passing, and if `Changes` fails the jobs run. CodeQL always runs.
- **Affected-only runs**: on PRs, Turborepo tasks run with `--affected` (the changed workspaces and their dependents); on `main`, everything runs. Remote Cache via `TURBO_TOKEN` and `TURBO_TEAM`.

- `ci.yml`:
  - Runs on pushes to `main` and all PRs.
  - Can also be triggered manually (workflow dispatch), which is useful for running CI on a non-PR branch.
  - Uses pnpm caching via `actions/setup-node` for faster builds.
  - Includes concurrency control to cancel redundant runs. It does not run on PR title/body edits, so an edit can't cancel the build or replace required checks with skipped ones.
  - **AI Guardrails** (PR-only checks):
    - `test-coverage-check`: Verifies code changes in `apps/*/app/`, `apps/*/lib/` or `packages/*/src/` have corresponding tests
  - Quality gates (all builds; Turborepo tasks use `--affected` on PRs):
    - lint (every workspace, then the root)
    - typecheck
    - `pnpm deadcode` (knip) and `pnpm audit:secrets`
    - `validate:links` (fails CI on broken internal markdown links)
    - unit tests with coverage
    - build
    - Playwright E2E, visual regression and accessibility tests
  - Uploads Playwright artifacts on failure for debugging
  - Cross-site suite (`tests/cross-site`) when either app, or a package they share, changed
- `pr-template.yml`:
  - `pr-template-check`: Validates PR template compliance and ADR links for architecture changes. Runs on PR edits too, in its own workflow so it never cancels `ci.yml`.
- `ku-cards.yml`:
  - [KU Cards gate](https://github.com/vicenteopaso/ku-cards-gate): asks each PR what its author does not know, and fails while a question is open. The answers go into the PR description; `.github/ku-cards.md` says how. Settings: `.github/ku-cards.json`.
- `ku-cards-save.yml`:
  - After a merge, saves those answers as a file in `docs/known-unknowns/`. `main` takes no direct commits, so they arrive in one open PR from the branch `ku-cards/entries`, which somebody has to merge now and then.
  - Can be started by hand with the number of a merged PR whose answers are missing.
- `update-visual-snapshots.yml`:
  - Manual workflow to update Playwright visual baselines by running `pnpm test:visual:update` and committing/pushing the updated snapshots.
  - Has an optional checkbox that controls whether CI runs on the snapshot update commit. When enabled, requires `PAT_WORKFLOW_TRIGGER` secret (PAT with `repo` and `workflow` scopes) to trigger CI; falls back to `GITHUB_TOKEN` which cannot trigger CI on PRs.
- `coverage.yml`:
  - Runs unit tests with coverage reporting.
  - Uploads coverage artifacts.
- `lighthouse-ci.yml`:
  - Runs Lighthouse CI audits per app (opa.so, consulting.opa.so) and device (desktop,
    mobile) in parallel: on PRs, the English pages once each; after each merge, every
    prerendered page in both locales, three runs each. The "Performance Audit" check
    passes only if every app and device passes.
  - Enforces minimum category scores (mobile performance warns for now):

    | Category       | opa.so | consulting.opa.so |
    | -------------- | ------ | ----------------- |
    | Performance    | 90     | 95                |
    | Accessibility  | 90     | 100               |
    | Best Practices | 90     | 95                |
    | SEO            | 95     | 95                |

  - Uploads reports as artifacts and posts a summary comment on PRs.
  - Fails CI when any category score falls below its minimum; individual
    metric budgets (FCP, LCP, CLS, TBT, Speed Index) warn.
- `accessibility.yml`:
  - Runs a basic accessibility audit: `pnpm audit:a11y` (fails when potential `<Image />` `alt` issues are detected).
- `security-audit.yml`:
  - Runs `pnpm audit` on dependency changes and weekly.
  - Creates GitHub issues for detected vulnerabilities.
- `codeql.yml`:
  - Runs GitHub CodeQL analysis (JavaScript/TypeScript) on pushes to `main`, every PR targeting `main` (documentation-only ones too), and a weekly schedule.
- `release-drafter.yml`:
  - Builds a draft changelog and release notes based on PR labels (features, fixes, docs, maintenance).
- `automerge.yml`:
  - Listens for completed `CI` and `CodeQL` workflow runs.
  - Automatically merges certain PRs when all required checks pass and branch protection allows it:
    - Dependabot PRs authored by `dependabot[bot]` with the `dependencies` label.
    - PRs authored by `vicenteopaso` with the `copilot-automerge` label (intended for safe Copilot-assisted changes).
- `sync-labels.yml`:
  - Syncs repository labels from `.github/labels.yml` configuration.
- `sdd-check.yml`:
  - Validates `sdd.yaml` against `sdd.schema.json` on PRs that change either.
- `translate.yml`:
  - Manual DeepL translation of opa.so's English content (see [Internationalization](#internationalization-i18n)).
- `vercel.yml`:
  - Builds and deploys each app to its own Vercel project: previews from PRs, production from `main` (see [Deployment](#deployment)).

Dependabot is configured in `.github/dependabot.yml` to open weekly PRs for Node dependencies (via pnpm) and GitHub Actions updates, labeling them as `dependencies` (and `github-actions` for workflow updates) and grouping minor/patch bumps.

> Note: For auto-merge to work safely, branch protection on `main` should require the `CI` and `CodeQL` checks and allow auto-merge.

---

## Labels

Labels are managed via `.github/labels.yml` and synced automatically by the `sync-labels.yml` workflow.

### Category labels

- `enhancement`, `feature` – New features or improvements.
- `bug`, `fix` – Bug fixes.
- `documentation`, `docs` – Documentation-only changes.
- `chore`, `refactor` – Maintenance and refactoring changes.

### Automation labels

- `dependencies` – Dependency update PRs (applied by Dependabot), also used by Release Drafter.
- `github-actions` – GitHub Actions workflow updates (applied by Dependabot).
- `copilot-automerge` – Opt-in label for PRs authored by `vicenteopaso` that are safe to auto-merge when all required checks pass.
- `skip-changelog` – Exclude a PR from Release Drafter's generated release notes.

### Version labels (Release Drafter)

- `major` – Triggers a major version bump.
- `minor` – Triggers a minor version bump (also triggered by `enhancement`, `feature`, and by a PR title that starts with `feat:`).
- `patch` – Triggers a patch version bump (also triggered by `bug`, `fix`, `chore`, `docs`, `dependencies`).

---

## Maintainer guide: branch protection & auto-merge

To get the most out of CI, CodeQL, Dependabot, and auto-merge:

1. In **Settings → Branches**, add a branch protection rule for `main`:
   - Require a pull request before merging.
   - Require status checks to pass before merging, including at least:
     - The main CI job from `ci.yml`.
     - The `CodeQL` job from `codeql.yml`.
   - Enable **Allow auto-merge**.
2. Keep the following labels available in the repository:
   - `dependencies`, `github-actions`, `copilot-automerge`, `enhancement`, `feature`, `bug`, `fix`, `documentation`, `docs`, `chore`, `refactor`, `skip-changelog`, `major`, `minor`, `patch`.
3. When opening PRs:
   - Dependabot will label its own PRs (`dependencies`, `github-actions`) automatically.
   - For your own PRs that are safe for auto-merge, add the `copilot-automerge` label.

With these rules in place, the `automerge.yml` workflow will only merge PRs that:

- Come from trusted sources (Dependabot or `vicenteopaso` + `copilot-automerge`).
- Have all required checks (CI and CodeQL) green.
- Satisfy your branch protection requirements.

---

## Deployment

Both apps are built in **GitHub Actions** and deployed to **Vercel** as prebuilt deployments, each to its own Vercel project:

- Preview deployments run from pull requests against `main`
- Production deployments run from pushes to `main`
- Build command: `vercel build` (`--prod` for production)
- Deploy command: `vercel deploy --prebuilt` (`--prod` for production)
- Root Directories: `apps/opa-so` (opa.so) and `apps/consulting` (consulting.opa.so).
- Each app deploys only when it, or a package it depends on, changed.
- Vercel Git deployments are disabled in each app's `vercel.json`, so GitHub Actions is the single deployment path.
- Environment variables:
  - opa.so: `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` and `NEXT_PUBLIC_FORMSPREE_KEY` for the contact form, and Sentry variables for error tracking (see **[docs/SENTRY_SETUP.md](./docs/SENTRY_SETUP.md)**)
  - consulting.opa.so: none

For complete deployment details, required GitHub secrets, manual redeployment instructions, and troubleshooting, see **[docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)**.

---

## Documentation

For deeper context, see:

- **[docs/CONSTITUTION.md](./docs/CONSTITUTION.md)** and **[sdd.yaml](./sdd.yaml)** — Governance invariants and the machine-readable system spec
- **[docs/adr/](./docs/adr/README.md)** — Architecture decision records
- **[docs/specs/consulting-opa-so/](./docs/specs/consulting-opa-so/spec.md)** — consulting.opa.so spec, plan and tasks
- **[docs/AI_AGENT_GUIDE.md](./docs/AI_AGENT_GUIDE.md)** — AI agent quick reference (commands, patterns, constraints)
- **[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)** — Design decisions, tech stack justifications, and constraints
- **[docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)** — Deployment guide, GitHub Actions workflow, and environment configuration
- **[docs/ENGINEERING_STANDARDS.md](./docs/ENGINEERING_STANDARDS.md)** — Cross-cutting architecture, quality, a11y, security, and governance intent
- **[docs/AI_GUARDRAILS.md](./docs/AI_GUARDRAILS.md)** — AI coding rules: required practices, forbidden patterns, and review checklist
- **[docs/TESTING.md](./docs/TESTING.md)** — Comprehensive testing guide (unit, E2E, visual regression)
- **[docs/VISUAL_REGRESSION_TESTING.md](./docs/VISUAL_REGRESSION_TESTING.md)** — Visual regression testing strategy with Playwright
- **[docs/ACCESSIBILITY.md](./docs/ACCESSIBILITY.md)** — Accessibility (a11y) strategy and checklist
- **[docs/SEO_GUIDE.md](./docs/SEO_GUIDE.md)** — SEO best practices and implementation
- **[docs/SECURITY_POLICY.md](./docs/SECURITY_POLICY.md)** — Threat model, security headers, and defense-in-depth
- **[docs/SECURITY_BOT_MANAGEMENT.md](./docs/SECURITY_BOT_MANAGEMENT.md)** — Bot traffic handling, attack vector blocking, and log noise reduction
- **[docs/ERROR_HANDLING.md](./docs/ERROR_HANDLING.md)** — Error handling patterns and observability stack
- **[docs/CONTACT_FLOW.md](./docs/CONTACT_FLOW.md)** — Contact form architecture and security
- **[docs/API_PATTERNS.md](./docs/API_PATTERNS.md)** — API route patterns and validation
- **[docs/CONFIGURATION.md](./docs/CONFIGURATION.md)** — Environment variables and configuration
- **[docs/SENTRY_SETUP.md](./docs/SENTRY_SETUP.md)** — Comprehensive Sentry configuration and setup guide
- **[docs/PROFILE_API.md](./docs/PROFILE_API.md)** — opa.so's Profile API for agents
- **[docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md)** — Design tokens, component catalog, and theming
- **[docs/components/README.md](./docs/components/README.md)** — Component documentation catalog
- **[CONTRIBUTING.md](./CONTRIBUTING.md)** — Code style, linting, testing guidelines, and PR process
- **[docs/RELEASE_PROCESS.md](./docs/RELEASE_PROCESS.md)** — Versioning, changelog, and release workflow
- **[CHANGELOG.md](./CHANGELOG.md)** — Version history and release notes

---

## License

This project is open-sourced under the [MIT License](./LICENSE).

- See `SECURITY.md` for the security policy and reporting guidelines.
- See `SUPPORT.md` for support, contact information, and expectations.
