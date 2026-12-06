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

This repo contains the source for my personal site and CV, built with Next.js App Router and a content-first approach. It renders a Home page at the root (`/`) and a structured CV at `/cv` from markdown/JSON content, and includes a spam‑protected contact flow using Cloudflare Turnstile and Formspree.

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

- **Framework**: Next.js (App Router, `app/` directory, typed routes)
- **Language**: TypeScript, React 19
- **Styling**: Tailwind CSS v4, custom design tokens, utility classes (e.g. `shell`, `section-card`)
- **UI components**: hand-built React components on native elements (no third-party widget library)
- **Theming**: `next-themes` for light/dark mode with `class` attribute on `<html>`
- **Content**:
  - Markdown files organized by locale (`content/en/`, `content/es/`)
  - About page: `content/[locale]/about.md`
  - CV page: `content/[locale]/cv.md` (markdown + JSON)
  - Pages read content from the filesystem at build time via `fs` + `gray-matter`; `lib/content.ts` validates frontmatter (name/title/slug required) with Zod
  - Shared ReactMarkdown components config in `lib/markdown-components.tsx` for consistent typography on policy/governance docs
- **Forms / backend**:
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
- **Quality Gates**: All AI-generated code must pass the same rigorous CI checks as human-written code: linting, type checking, unit tests (90% coverage), E2E tests, accessibility audits, security scans, and Lighthouse performance budgets.
- **Security Constraints**: AI cannot bypass security controls (Turnstile verification, rate limiting, input validation, safe HTML rendering) or introduce vulnerabilities. All changes are scanned by CodeQL and dependency audits.
- **Human Oversight**: Architectural decisions remain human-driven. Security-sensitive changes require manual review. AI suggestions are validated against documented patterns.

### Governance Documentation

- **[docs/AI_GUARDRAILS.md](./docs/AI_GUARDRAILS.md)** — Constraints, safety measures, and mandatory quality gates for AI-assisted development
- **[docs/FORBIDDEN_PATTERNS.md](./docs/FORBIDDEN_PATTERNS.md)** — Anti-patterns and prohibited changes (security, accessibility, architecture)
- **[docs/REVIEW_CHECKLIST.md](./docs/REVIEW_CHECKLIST.md)** — Pre-merge validation checklist for all changes (AI or human)
- **[content/en/technical-governance.md](./content/en/technical-governance.md)** — How documentation-first engineering enables AI assistance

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

- `apps/opa-so/` – the opa.so Next.js app (everything listed below).
- `packages/config/` – `@opaso/config`: shared ESLint (including the workspace-boundaries rule), TypeScript, Vitest, Playwright and Lighthouse bases, and the CI docs-only change detector.
- `scripts/` – repository scripts: `scan-secrets.mjs`, `check-version-sync.mjs`, `check-pr-tests.mjs`, `clean-local.mjs`.
- `turbo.json`, `pnpm-workspace.yaml`, `knip.jsonc`, `.prettierrc`, `.husky/`, `.github/` – workspace-wide tooling.

Inside `apps/opa-so/`:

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
  - `components/`
    - `BrutalistNav.tsx` – Primary v3 navigation: logo, nav links, High Contrast toggle, locale toggle, theme toggle.
    - `BrutalistFooter.tsx` – Primary v3 footer with locale-prefixed policy links.
    - `ContrastToggle.tsx` – High Contrast switch (WCAG G174 conforming alternate; see ADR-0003).
    - `V3ContactForm.tsx` – Inline contact form (homepage `#contact` section); loads Turnstile on first interaction.
    - `CvRefCard.tsx` / `CvRefsGrid` – CV references 2-column grid with hover-expand overlay.
    - `ContentPageShell.tsx` – Shared wrapper for markdown-backed content pages.
    - `LocaleProvider.tsx` – Locale context; persists preference cookie and syncs `<html lang>`.
    - `ThemeProvider.tsx` – Wraps `next-themes` configuration.
    - `ErrorBoundary.tsx`, `GlobalErrorHandler.tsx` – Client error capture routed through `lib/error-logging.ts`.
    - `JsonLd.tsx` – Server-rendered JSON-LD script.
    - `AnalyticsWrapper.tsx` – Vercel Analytics + Speed Insights (skipped under Playwright).
    - `WebMcpInit.tsx` – Registers read-only WebMCP tools for in-browser agents.
    - `FoundLuggageNotifier.tsx` – Fires the found-luggage page visit notification.
    - `icons.tsx` – Shared SVG icon primitives (currently `ContrastIcon`).

  - `api/contact/route.ts` – Validates and forwards contact form submissions (Turnstile verification + Formspree).
  - `api/content/[slug]/route.ts` – Serves markdown content (cookie policy, privacy policy, tech stack) as JSON `{ title, body }` for use by pages.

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
- `styles/globals.css` – Tailwind CSS v4 setup, design tokens, global typography, layout utilities.
- `scripts/`
  - `audit-a11y.mjs` – Lightweight, non-blocking accessibility audit (run via the `accessibility.yml` workflow).
  - `validate-links.mjs` – Validates internal markdown links against known app routes (run in the main `ci.yml` workflow).
- Config:
  - `next.config.mjs` – Next.js config (Sentry wrapping when configured).
  - `tsconfig.json` – Extends `@opaso/config/tsconfig/nextjs.json`, with path mapping for `@/*`.
  - `eslint.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `lighthouserc.js` – the shared `@opaso/config` bases plus opa.so's own exceptions.
  - `vercel.json` – Turns off Vercel Git deployments.

> Note: content pages that read locale-specific markdown from `content/[locale]/` (e.g., `cv/page.tsx` and the policy/governance pages) load files at build time via `lib/content.ts`’s `loadContentPage()`, which validates frontmatter with Zod. There is no content-layer build step — `content/*.md` is read directly.

---

## Getting started

> For contribution-specific details (pnpm usage, common commands, and workflow expectations), see `CONTRIBUTING.md`.

### Prerequisites

- Node.js (LTS recommended)
- pnpm (preferred package manager for this project)

### Installation

```bash
pnpm install
```

Run every command from the repository root. Root scripts run the matching Turborepo task in every workspace; to target one app, use `pnpm --filter opa-so <script>`.

### Running the dev server

```bash
pnpm dev
```

Then open `http://localhost:3000` in your browser.

The main routes are:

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

### Environment Variables & Security

**⚠️ Never commit secrets to the repository.**

This project uses environment variables for all sensitive configuration. Each app keeps its own: see `apps/opa-so/.env.example` for the complete list.

**Setup for local development:**

```bash
# Copy the example file next to the app
cp apps/opa-so/.env.example apps/opa-so/.env.local

# Edit apps/opa-so/.env.local with your actual keys
# .env.local is in .gitignore and will not be committed
```

**Required variables for full functionality:**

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

`/sitemap.xml` and `/robots.txt` are generated at build time by `app/sitemap.ts` and `app/robots.ts`. The sitemap lists every path in `INDEXABLE_PATHS` (`lib/seo.ts`) for each locale, with hreflang alternates. Every page also emits a canonical URL and hreflang links. See [docs/SEO_GUIDE.md](./docs/SEO_GUIDE.md).

---

## Editing content

Content files are organized by locale in `content/en/` (English source) and `content/es/` (Spanish translations). Spanish content is auto-generated via DeepL when English content changes.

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

The site includes automated translation support using DeepL to generate Spanish translations from English source content.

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

2. **Automated translation** (CI):
   - Triggered automatically when changes are pushed to `content/en/**` or `i18n/en/**`.
   - The workflow runs `apps/opa-so/scripts/translate.mjs` (`pnpm translate`) to generate Spanish translations.
   - Translated files are committed back to the repository.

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

The contact flow is:

1. **Client dialog** (`ContactDialog.tsx`)
   - Radix `Dialog` with:
     - Required email and message fields.
     - Optional phone field.
     - Hidden `website` field (honeypot) for basic spam protection.
     - Hidden `domain` field, set to `https://opa.so`.
   - Integrates **Cloudflare Turnstile**:
     - The Turnstile script is loaded globally in `app/layout.tsx`.
     - A global `window.onTurnstileSuccess` callback receives the token.
     - The widget is inserted into a `<div className="cf-turnstile" ...>` container.
   - On submit, sends `POST /api/contact` with:
     - `email`, `phone?`, `message`, `domain?`, `turnstileToken`, `honeypot?`.

2. **API route** (`app/api/contact/route.ts`)
   - Validates payload with `zod`.
   - Anti‑spam & origin checks:
     - If `honeypot` is non‑empty → return `{ ok: true }` and do nothing else.
     - If `domain` is present and not equal to the allowed domain → `400` error.
   - Turnstile verification:
     - Requires `TURNSTILE_SECRET_KEY` in the environment.
     - Reads client IP from `x-forwarded-for` or `cf-connecting-ip` if present.
     - Calls `https://challenges.cloudflare.com/turnstile/v0/siteverify`.
   - **Basic rate limiting**:
     - Uses a simple in-memory counter (`lib/rate-limit.ts`) keyed by client IP.
     - Allows a small number of requests per minute and then responds with `429 Too Many Requests`.
     - Includes a `Retry-After` header and a user-friendly error message, and does **not** call external services when the limit is exceeded.
   - On success:
     - Forwards the payload to a Formspree endpoint.
   - On failure:
     - Returns appropriate `4xx`/`5xx` responses with generic messages (no internal details leaked).

### Required environment variables

To enable the contact form:

- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` – Public site key used on the client.
- `TURNSTILE_SECRET_KEY` – Secret key used server‑side for Turnstile verification.

The Formspree endpoint is hard‑coded in the route handler; update it there if you change providers or form IDs.

---

## Scripts

All scripts are defined in `package.json` and intended to be run via pnpm.

### Core scripts

```bash
# Dev server (Next.js, port 3000)
pnpm dev

# Production build
pnpm build

# Start production server (after `pnpm build`)
pnpm start

# Generate sitemap (requires `pnpm build` first)
pnpm sitemap
```

### Composite scripts

These are designed for common developer workflows.

```bash
# Full local reset: wipes environment (node_modules, caches) and rebuilds
pnpm reset

# Full local verification: runs everything needed to guarantee correctness (mirrors CI)
pnpm verify
```

- **`reset`** — Cleans build artifacts, caches, and common macOS/iCloud junk files (for example duplicate generated files like `next-env.d 2.ts`), reinstalls dependencies, and rebuilds the project. Use after upgrading dependencies, switching branches with lockfile changes, or when the environment is in an inconsistent state.
- **`verify`** — Runs the full verification pipeline: install → lint → typecheck → validate:links → test → test:e2e → build. Use before pushing changes to ensure local correctness matches CI expectations. Requires Playwright browsers to be installed (`npx playwright install --with-deps`).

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

# Run Lighthouse CI audit
# ⚠️  This command is designed for CI and will fail locally
# For local Lighthouse testing: Run `pnpm dev`, open Chrome DevTools → Lighthouse tab
pnpm audit:lighthouse
```

### Type checking

```bash
pnpm typecheck
```

### Testing

```bash
# Unit tests (Vitest, jsdom)
pnpm test

# Watch mode for unit tests
pnpm test:watch

# End-to-end tests (Playwright)
pnpm test:e2e

# End-to-end tests with UI (Playwright)
pnpm test:e2e:ui

# Visual regression tests
pnpm test:visual

# Update visual regression baselines
pnpm test:visual:update

# Generate unit test coverage reports
pnpm coverage
```

Coverage reports are written to `coverage/unit` and enforced with minimum thresholds for lines, statements, branches, and functions.

Some low-level infrastructure and static content wrappers are intentionally excluded from coverage (see `vitest.config.ts`), including:

- Build artifacts, scripts, and config files.
- Static content pages for cookie policy, privacy policy, and tech stack (`app/api/content/**`, `app/cookie-policy/**`, `app/privacy-policy/**`).
- Visual-only components such as `ImpactCards` where behavior is also validated via higher-level tests.

Before running Playwright tests locally, ensure:

1. The dev server is running (`pnpm dev` on `http://localhost:3000`).
2. Playwright browsers are installed at least once:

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
- `pr-template.yml`:
  - `pr-template-check`: Validates PR template compliance and ADR links for architecture changes. Runs on PR edits too, in its own workflow so it never cancels `ci.yml`.
- `update-visual-snapshots.yml`:
  - Manual workflow to update Playwright visual baselines by running `pnpm test:visual:update` and committing/pushing the updated snapshots.
  - Has an optional checkbox that controls whether CI runs on the snapshot update commit. When enabled, requires `PAT_WORKFLOW_TRIGGER` secret (PAT with `repo` and `workflow` scopes) to trigger CI; falls back to `GITHUB_TOKEN` which cannot trigger CI on PRs.
- `coverage.yml`:
  - Runs unit tests with coverage reporting.
  - Uploads coverage artifacts.
- `lighthouse-ci.yml`:
  - Runs Lighthouse CI audits for desktop and mobile in parallel: on PRs, the English
    pages once each; after each merge, every prerendered page in both locales, three
    runs each. The "Performance Audit" check passes only if both devices pass.
  - Enforces baseline quality thresholds:
    - Performance ≥ 90
    - Accessibility ≥ 90
    - Best Practices ≥ 90
    - SEO ≥ 95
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
- `minor` – Triggers a minor version bump (also triggered by `enhancement`, `feature`).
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

The app is built in **GitHub Actions** and deployed to **Vercel** as a prebuilt deployment:

- Preview deployments run from pull requests against `main`
- Production deployments run from pushes to `main`
- Build command: `vercel build` (`--prod` for production)
- Deploy command: `vercel deploy --prebuilt` (`--prod` for production)
- The Vercel project's Root Directory is `apps/opa-so`.
- Each deploy runs only when `opa-so` or a package it depends on changed.
- Vercel Git deployments are disabled in `apps/opa-so/vercel.json` so GitHub Actions is the single deployment path.
- Environment variables:
  - `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` for the contact form
  - Sentry variables for error tracking (see **[docs/SENTRY_SETUP.md](./docs/SENTRY_SETUP.md)**)

For complete deployment details, required GitHub secrets, manual redeployment instructions, and troubleshooting, see **[docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)**.

---

## Documentation

For deeper context, see:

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
