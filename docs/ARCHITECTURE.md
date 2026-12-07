# Architecture Overview

This document describes the technical architecture of the `vicenteopaso-vibecode` monorepo and its two sites, opa.so and consulting.opa.so, including system components, key flows, and deployment model.

## Goals

> Governance: `docs/CONSTITUTION.md` is the highest-precedence governance document.
> Within its constraints, the machine-readable System Design & Development
> Specification (SDD) for this repository lives in `../sdd.yaml`. This document
> provides the narrative architecture overview that complements the SDD.

- Future-proof, SEO-first personal site (opa.so) and consulting site (consulting.opa.so) on shared packages
- Minimal client-side JavaScript
- Accessible by default (WCAG-aware)
- Easy to extend with new content and sections

## Solution-Agnostic Guidance

- This document describes the current implementation. The authoritative, solution-agnostic specification is `../sdd.yaml`.
- Architecture principles (composition, separation of concerns, a11y/SEO/perf/security baselines) apply regardless of the chosen framework or libraries.
- Changes that impact system boundaries, critical flows, or cross-cutting concerns must update `sdd.yaml` and the relevant documentation.
- **Significant architectural decisions** should be captured as Architecture Decision Records (ADRs) in `docs/adr/`. See [ADR README](./adr/README.md) for guidance.

## Stack

- **Repository**: pnpm workspaces + Turborepo monorepo ([ADR-0005](./adr/0005-monorepo-pnpm-workspaces-turborepo.md))
- **Runtime**: Node.js 24 (LTS)
- **Framework**: Next.js 16 (App Router, RSC)
- **Content**: opa.so: Markdown + JSON CV, read directly from the filesystem at build time (`fs` + `gray-matter`) and validated against a Zod schema in `lib/content.ts`. consulting.opa.so: zod-validated TypeScript modules ([ADR-0010](./adr/0010-consulting-content-as-typed-modules.md))
- **Styling**: Tailwind CSS v4 on `@opaso/tokens`; hand-built components on native elements (no widget library)
- **Deployment**: Vercel, one project per app, deployed from GitHub Actions
- **Testing**: Unit (Vitest) + E2E (Playwright)
- **Observability**: opa.so: Vercel Analytics/Speed Insights + Sentry (sampled traces, replay, alerts). consulting.opa.so: Speed Insights only, no Sentry and no environment variables

## Monorepo Layout

The repository is a pnpm workspace run by Turborepo ([ADR-0005](./adr/0005-monorepo-pnpm-workspaces-turborepo.md)). Each app is a separate Next.js project and a separate Vercel project.

```
apps/
├── opa-so/            # opa.so: everything described in the rest of this document
└── consulting/        # consulting.opa.so: landing page and unlisted rate card (see below)
packages/
├── config/            # @opaso/config: ESLint (incl. workspace-boundaries and no-colour-literals
│                      # rules), TypeScript, Vitest, Playwright, Lighthouse and security-header
│                      # bases; CI docs-only detector
├── tokens/            # @opaso/tokens: the only source of colour, type and spacing values (ADR-0007)
├── ui/                # @opaso/ui: shared CSS, header shell, footer, ThemeProvider, toggles,
│                      # language switch, section marker, contents index, stat strip
├── i18n/              # @opaso/i18n: locales, Accept-Language negotiation, locale redirects, hreflang
├── preferences/       # @opaso/preferences: shared theme, contrast and language cookies,
│                      # migration and the before-paint script (ADR-0006)
└── identity/          # @opaso/identity: name, email, profile and site URLs
tests/
└── cross-site/        # both apps on opa.test and consulting.opa.test: shared preferences (PREF-01)
scripts/               # repository scripts: secret scan, version sync, PR test check
turbo.json             # task graph, cache inputs/outputs, env per task
pnpm-workspace.yaml    # workspaces, overrides, allowed build scripts
```

`@opaso/ui` may import `tokens`, `i18n` and `preferences`; the other packages import no other package.

**Dependency rules** (enforced by the `opaso/workspace-boundaries` ESLint rule in every workspace):

- Apps import packages by their `@opaso/*` name, never by relative path.
- A package imports only the packages in its allow list; never an app or an app's `@/` alias.
- Apps never import each other.

## consulting.opa.so

`apps/consulting` is built to the [consulting.opa.so spec](./specs/consulting-opa-so/spec.md) and [plan](./specs/consulting-opa-so/plan.md). Paths in this section are relative to `apps/consulting/`.

| Route                         | What it is                                                                                                                                                                                   |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                           | `proxy.ts` redirects to `/en` or `/es`: the shared language cookie first, then `Accept-Language` (`@opaso/i18n`)                                                                             |
| `/en`, `/es`                  | Landing page: practices, engagements with "from" prices, track record, FAQ, booking                                                                                                          |
| `/en/rates`, `/es/rates`      | Rate card: unlisted, not secret. `noindex, nofollow` in the page's robots meta and an `X-Robots-Tag` header; not in the sitemap ([ADR-0008](./adr/0008-rate-card-is-unlisted-not-secret.md)) |
| `/llms.txt`                   | Agent summary built from the landing content (`lib/llms.ts`)                                                                                                                                 |
| `/sitemap.xml`, `/robots.txt` | Landing page only, with hreflang alternates                                                                                                                                                  |

- **Content** ([ADR-0010](./adr/0010-consulting-content-as-typed-modules.md)): `content/pricing.ts` holds every price, once; `content/{en,es}/*.ts` hold the copy; `content/index.ts` validates both with zod on import and builds the views pages render. Components never format prices. Turning off `partnerRate.enabled` removes every partner element.
- **Booking** ([ADR-0009](./adr/0009-cal-com-booking-as-click-loaded-popup.md)): each booking button is a real link to the Cal.com page (new tab without JavaScript, on a modified click and in High Contrast mode); a plain click opens Cal.com's popup, loading the embed on that first click.
- **Shared shell**: header, footer, theme, High Contrast and language toggles from `@opaso/ui`; preferences shared with opa.so through `@opaso/preferences` cookies ([ADR-0006](./adr/0006-shared-preference-cookies-next-themes-bridge.md)).
- **Security**: the shared header base from `@opaso/config/security-headers`, widened only for `https://app.cal.com` (script and frame). No environment variables, secrets, forms or third-party scripts apart from Cal.com on click and Speed Insights.
- **Links from opa.so**: the opa.so nav, footer and home page link here, and opa.so redirects its old `/consulting` paths permanently (`apps/opa-so/lib/consulting-redirects.mjs`).

**Unless stated otherwise, the paths in the rest of this document are relative to `apps/opa-so/`.**

## System Map

### High-Level System Architecture

```mermaid
graph TB
    subgraph Vercel["Vercel (CDN + Edge Network)"]
        subgraph NextJS["Next.js App Router (SSR + SSG)"]
            App["app/<br/>(routes & layouts)"]
            Components["app/components/<br/>(UI components)"]
            API["app/api/<br/>(API routes)"]
            Lib["lib/<br/>(utilities & services)"]
        end

        Content["content/<br/>(markdown)"]
        Security["Security Headers<br/>- CSP<br/>- COOP/COEP"]
    end

    subgraph External["External Services"]
        Turnstile["Cloudflare<br/>Turnstile"]
        Formspree["Formspree"]
        Sentry["Sentry<br/>(errors)"]
    end

    Content --> NextJS
    NextJS --> Security
    NextJS --> External

    style Vercel fill:#e1f5ff
    style NextJS fill:#fff4e6
    style External fill:#ffe6f0
```

**ASCII representation (for terminals without Mermaid support):**

```
┌─────────────────────────────────────────────────────────────┐
│                   Vercel (CDN + Edge Network)                │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Next.js App Router (SSR + SSG)                       │  │
│  │  ├─ app/                  (routes & layouts)          │  │
│  │  ├─ app/components/       (UI components)             │  │
│  │  ├─ app/api/              (API routes)                │  │
│  │  └─ lib/                  (utilities & services)      │  │
│  └───────────────────────────────────────────────────────┘  │
│           ▲                        │                         │
│           │                        ▼                         │
│  ┌────────────────┐      ┌──────────────────┐               │
│  │  content/      │      │  Security Headers │               │
│  │  (markdown)    │      │  - CSP            │               │
│  │                │      │  - COOP/COEP      │               │
│  └────────────────┘      └──────────────────┘               │
└─────────────────────────────────────────────────────────────┘
         │                           │
         │                           └──────────────┐
         │                                          ▼
         │                              ┌────────────────────────┐
         │                              │  External Services     │
         │                              │  ├─ Cloudflare         │
         │                              │  │   Turnstile         │
         │                              │  ├─ Formspree          │
         │                              │  └─ Sentry (errors)    │
         │                              └────────────────────────┘
```

## High-Level Design

- `app/` — Route segments and layout composition using the App Router
- `content/` — Markdown source of truth for pages and CV content
- `lib/` — Shared utilities (SEO, analytics, schema JSON-LD, content loading/validation)
- `components/` — Reusable presentational and layout components
- `styles/` — Global and design token styles
- `scripts/` — Automation scripts (OG generation, link validation, a11y audits)

Rendering is handled primarily via **Server Components**, with Client Components
introduced only where interactivity is required.

## Content Model & Rendering

- Content is organized by locale under `content/[locale]/` (e.g., `content/en/about.md`, `content/es/about.md`)
- `content/[locale]/about.md` contains frontmatter and markdown for the About page
- `content/[locale]/cv.md` contains frontmatter and a JSON object in the markdown body for the CV
- Markdown-backed content pages under `app/[lang]/` (e.g., policies/governance pages and `cv/page.tsx` for CV frontmatter) read locale-specific content files at build time using `fs` + `gray-matter` / `JSON.parse`, via the shared `loadContentPage()` helper in `lib/content.ts`, which validates frontmatter (required `name`/`title`/`slug`) with Zod

**Content Rendering Flow:**

```mermaid
sequenceDiagram
    participant User
    participant NextJS as Next.js Page<br/>(SSG at build)
    participant FS as Filesystem<br/>(content/[locale]/)
    participant Parser as gray-matter /<br/>JSON.parse
    participant Markdown as ReactMarkdown
    participant Schema as Zod schema<br/>(lib/cv.ts)
    participant Browser

    User->>NextJS: Request /en/about or /es/cv
    NextJS->>NextJS: Extract locale from [lang] param
    NextJS->>FS: fs.readFileSync(content/[locale]/*.md)
    FS-->>NextJS: Markdown file content
    NextJS->>Parser: Parse frontmatter
    Parser-->>NextJS: Frontmatter data

    alt CV Page
        NextJS->>Parser: JSON.parse(cv.json)
        Parser-->>NextJS: CV JSON object
        NextJS->>Schema: Validate (plain text only, no HTML)
        Schema-->>NextJS: Typed Cv data
    end

    NextJS->>Markdown: Render with component mappings
    Markdown-->>NextJS: React elements (raw HTML escaped)
    NextJS->>Browser: Return HTML to client
```

**Text representation:**

```
User requests /en/about or /es/cv
  ↓
Next.js page component (SSG at build time with force-static)
  ↓
Extract locale from [lang] route parameter
  ↓
Read markdown from content/[locale]/ directory (fs.readFileSync)
  ↓
Parse frontmatter with gray-matter
  ↓
For CV: extract and parse JSON object from body
  ↓
Render with ReactMarkdown using shared component mappings from `lib/markdown-components.tsx` (intro/about variants on `/about`, standard `markdownComponents` on policy/governance pages)
  ↓
For CV: validate cv.json with the Zod schema in lib/cv.ts (plain text only)
  ↓
ReactMarkdown escapes raw HTML (no rehype-raw), so no HTML sanitizer is needed
  ↓
Return HTML to client
```

**Key files:**

- `app/[lang]/page.tsx` - renders `content/[locale]/about.md` (About page for each locale)
- `app/[lang]/cv/page.tsx` - renders `content/[locale]/cv.md` with JSON CV parsing
- `lib/cv.ts` - Zod schema for `cv.json` (rejects HTML markup)
- `lib/i18n/` - locale detection and UI string translation utilities

**Error handling:**

- CV JSON parsing has graceful fallbacks for invalid JSON
- Missing files handled with appropriate error boundaries
- Logs errors to Sentry in production

## Contact Flow

The contact form implements defense-in-depth with multiple validation layers:

**Contact Form Submission Flow:**

```mermaid
sequenceDiagram
    participant User
    participant Dialog as ContactDialog<br/>(Client Component)
    participant Turnstile as Cloudflare<br/>Turnstile
    participant API as /api/contact<br/>(API Route)
    participant RateLimit as Rate Limiter
    participant Formspree
    participant Client

    User->>Dialog: Open contact dialog
    Dialog->>Turnstile: Load Turnstile widget
    Turnstile-->>Dialog: Widget loaded
    User->>Dialog: Fill form (email, message, phone?)
    User->>Turnstile: Complete challenge
    Turnstile-->>Dialog: Token received
    Dialog->>API: POST with form data + token

    API->>API: Validate request origin
    API->>API: Check honeypot field
    API->>RateLimit: Check rate limit (per-IP)

    alt Rate limit exceeded
        RateLimit-->>API: 429 Too Many Requests
        API-->>Client: Error: Too many requests
    else Rate limit OK
        RateLimit-->>API: OK
        API->>Turnstile: Verify token

        alt Token invalid
            Turnstile-->>API: Invalid
            API-->>Client: 400 Bad Request
        else Token valid
            Turnstile-->>API: Valid
            API->>API: Validate schema (Zod)

            alt Schema invalid
                API-->>Client: 400 Validation Error
            else Schema valid
                API->>Formspree: Forward form data
                Formspree-->>API: Success/Error
                API-->>Client: Return success/error
                Client-->>User: Show confirmation or error
            end
        end
    end
```

**Text representation:**

```
User opens contact dialog
  ↓
ContactDialog component loads Cloudflare Turnstile
  ↓
User fills form (email, message, optional phone)
  ↓
Turnstile challenge completes → token received
  ↓
Client POSTs to /api/contact
  ↓
API route validates:
  - Request origin (domain check)
  - Honeypot field (spam filter)
  - Rate limiting (per-IP)
  - Turnstile token verification
  - Form data schema (Zod)
  ↓
If valid: forward to Formspree
  ↓
Return success/error to client
  ↓
Client shows confirmation or error message
```

**Key files:**

- `app/components/ContactDialog.tsx` - client component with Turnstile integration
- `app/api/contact/route.ts` - API route handler with validation
- `lib/rate-limit.ts` - in-memory rate limiting (best-effort, per-instance)

**Security measures:**

- Cloudflare Turnstile verification (CAPTCHA alternative)
- Honeypot field to catch simple bots
- Origin/domain validation
- Rate limiting by client IP
- Content Security Policy (CSP) headers

**Data Flow Diagram:**

```mermaid
graph LR
    User([User Browser])
    Dialog[ContactDialog<br/>Component]
    Turnstile[Cloudflare<br/>Turnstile]
    API[/api/contact<br/>Route]
    Verify[Token<br/>Verification]
    Formspree[Formspree<br/>Email API]

    User -->|Opens dialog| Dialog
    Dialog <-->|Challenge/Token| Turnstile
    Dialog -->|POST form data| API
    API -->|Verify token| Verify
    Verify -->|Valid| API
    API -->|Forward email| Formspree
    Formspree -->|Confirmation| API
    API -->|Success/Error| User

    style User fill:#e1f5ff
    style Dialog fill:#fff4e6
    style Turnstile fill:#ffe6f0
    style API fill:#fff4e6
    style Formspree fill:#e6ffe6
```

**Text representation:**

```
┌──────────┐      ┌──────────────┐      ┌─────────────┐
│  User    │─────▶│ ContactDialog│─────▶│ Cloudflare  │
│  Browser │      │  Component   │      │ Turnstile   │
└──────────┘      └──────────────┘      └─────────────┘
     ▲                    │                     │
     │                    ▼                     ▼
     │            ┌──────────────┐      ┌─────────────┐
     │            │  /api/contact│◀─────│   Token     │
     │            │  Route       │      │ Verification│
     │            └──────────────┘      └─────────────┘
     │                    │
     │                    ▼
     │            ┌──────────────┐
     └────────────│  Formspree   │
                  │  Email API   │
                  └──────────────┘
```

## SEO & Metadata

- SEO is centralized in a small `lib/seo` layer (site config, base metadata, and JSON-LD helpers).
- The root layout is `app/[lang]/layout.tsx`, so every page's prerendered HTML has the correct `<html lang>` ([ADR-0004](./adr/0004-per-locale-root-layout.md)). Unmatched URLs render the localized `app/global-not-found.tsx` (HTTP 404).
- Every page's `generateMetadata` uses `pageMetadata()` / `contentPageMetadata()`: localized title and description, canonical URL, and hreflang alternates.
- JSON-LD is server-rendered by `app/components/JsonLd.tsx` from builders in `lib/seo.ts`, derived from `content/<locale>/cv.json`.
- `app/sitemap.ts` and `app/robots.ts` generate `/sitemap.xml` (with hreflang alternates) and `/robots.txt` at build time.
- Open Graph images are generated via locale-aware routes (`app/[lang]/opengraph-image.tsx` and `app/[lang]/cv/opengraph-image.tsx`).
  - Images are dynamically generated using Next.js ImageResponse API
  - Support both English (`/en/opengraph-image`) and Spanish (`/es/opengraph-image`) with translated content
  - Each locale receives appropriately translated badge text, subtitles, and metadata

**SEO Implementation:**

- `lib/seo.ts` - single source of truth for site config (name, URL, description)
- `baseMetadata()` - returns Next.js `Metadata` object with defaults
- `pageMetadata()` / `localizedAlternates()` - per-page metadata with canonical + hreflang
- `getWebsiteJsonLd()`, `getPersonJsonLd()`, `getCvPageJsonLd()`, `getArticleJsonLd()` - JSON-LD builders
- `app/components/JsonLd.tsx` - server-renders a JSON-LD script

**Structured Data:**

- `WebSite` on all routes (root layout)
- `Person` on home; `ProfilePage` + `Person` + `Article`s (publications) on the CV; `Article` on article pages
- See `docs/SEO_GUIDE.md` for full details

## Testing & Coverage

- Unit tests are written with Vitest and run in a jsdom environment.
- Playwright handles end-to-end tests under `test/e2e`, targeting `http://localhost:3000`.
- Visual regression tests under `test/visual` use Playwright with masking utilities for deterministic screenshots.
- Coverage is collected via Vitest with thresholds enforced at **90% lines**, **90% statements**, **90% branches**, and **90% functions**, as configured in `vitest.config.ts` and described in `sdd.yaml`.
- CI runs linting, typechecking, unit tests, coverage, E2E tests, visual tests, accessibility checks, and CodeQL analysis on PRs and pushes to `main`.

**AI Guardrails:**

- Code changes in `app/` or `lib/` must include corresponding test changes (enforced by `scripts/check-pr-tests.mjs` in CI).
- PRs labeled `architecture-change` must link to an ADR in `docs/adr/` (enforced by PR template validation).
- All PRs must complete quality checkboxes: accessibility, SEO, security, error handling.
- See [ADR-0001](./adr/0002-implement-ai-guardrails.md) for rationale and [TESTING.md](./TESTING.md) for details.

**Test Commands:**

```bash
pnpm test              # Run Vitest unit tests
pnpm test:e2e          # Run Playwright E2E tests
pnpm test:visual       # Run Playwright visual regression tests
pnpm coverage          # Run tests with coverage report
```

## Security Architecture

**Security Headers Flow:**

```
All HTTP responses from Vercel
  ↓
next.config.mjs applies security headers
(base from @opaso/config/security-headers; the app adds
 its third-party origins: Turnstile, Formspree, Sentry)
  ↓
Headers attached to response:
  - Content-Security-Policy (CSP)
  - X-Frame-Options (DENY)
  - X-Content-Type-Options (nosniff)
  - Referrer-Policy (no-referrer-when-downgrade)
  - Permissions-Policy (restrictive)
  - Cross-Origin-Opener-Policy (same-origin)
  - Cross-Origin-Resource-Policy (same-origin)
  ↓
Browser enforces policies
```

**Defense in Depth:**

1. **Network Layer**: Vercel edge network with DDoS protection, CDN caching, HTTPS enforcement
2. **Application Layer**: CSP, CORS restrictions, input validation (Zod), output sanitization
3. **API Layer**: Rate limiting, honeypot filter, Turnstile verification, origin checks
4. **Monitoring**: Sentry error tracking, Vercel logs, structured logging

**CSP Configuration** (from `next.config.mjs`):

- Scripts: self, Turnstile, Sentry CDN (lazy-loaded Session Replay), inline Next.js. The WebMCP polyfill is bundled (`lib/webmcp.ts`), not loaded from a third-party CDN, is skipped on phones (`WebMcpInit.tsx`), where no agent extension can consume it, and on desktop is only downloaded after the first interaction (pointer, key, scroll or touch), so visits that read and leave never pay for it.
- Styles: self, inline (Tailwind)
- Images: self, data URIs
- Frames: Turnstile only
- Connect: self, Turnstile, Formspree
- Form actions: self, Formspree

See `docs/SECURITY_POLICY.md` for full security guidelines.

## Observability & Error Handling

**Current approach**: Vercel's observability is complemented by Sentry for aggregation, replay, and alerts.

- **Vercel Analytics**: Page views, user interactions
- **Vercel Speed Insights**: Core Web Vitals, performance metrics
- **Vercel Logs**: Server-side error logs (all `console.error()` output)
- **Production source maps**: Stack traces show original TypeScript line numbers
- **Sentry (Next.js SDK)**: Client/server exception tracking, issue grouping, breadcrumbs, session replay, and alerting

Sentry is configured via `sentry.client.config.ts`, `sentry.server.config.ts`, and `sentry.edge.config.ts`, with structured logging wired through `lib/error-logging.ts` and a `GlobalErrorHandler` client component.

**Why this stack?** For a low-traffic personal portfolio, Vercel's observability provides a solid baseline, while Sentry adds aggregation, replay, and alerting with minimal complexity. Sampling keeps overhead reasonable while still surfacing meaningful issues.

**When to tune**: If traffic exceeds ~10k users/month or error volume grows, revisit Sentry sampling and alert rules rather than adding new tooling.

See **[ERROR_HANDLING.md](./ERROR_HANDLING.md)** for full error handling patterns and debugging workflows.

## Build & Deployment Pipeline

### Local Development

Run from the repository root. Each command runs the Turborepo task in every workspace that has it.

```bash
pnpm dev              # Start dev servers (opa.so on 3000, consulting.opa.so on 3200)
pnpm lint             # ESLint in every workspace, then the root
pnpm format           # Run Prettier
pnpm typecheck        # TypeScript compilation check
pnpm test             # Run Vitest unit tests
pnpm test:e2e         # Run Playwright E2E tests
pnpm --filter opa-so <script>   # Run one app's script only (or --filter consulting)
```

Each app reads its environment from its own folder (`apps/opa-so/.env.local`); consulting.opa.so reads none.

### Build Process

```
1. pnpm install            # Install dependencies
2. pnpm build              # Next.js production build
   ├─ Compile TypeScript
   ├─ Generate static pages (SSG)
   ├─ Optimize assets
   ├─ Generate /sitemap.xml and /robots.txt (app/sitemap.ts, app/robots.ts)
   └─ Output to .next/
3. pnpm start              # Production server
```

### CI/CD (GitHub Actions → Vercel)

All builds and deploys run in GitHub Actions. Vercel's Git integration is off (`git.deploymentEnabled: false` in each app's `vercel.json`); `vercel.yml` builds with `vercel build` and deploys the prebuilt output.

```
Pull request
  ├─ Changes job: documentation only? ──yes──▶ heavy jobs skip (skipped = passing)
  │                                    (if the Changes job fails, the jobs run)
  ├─ Build & Verify       lint, typecheck, knip, secret scan, links, coverage, build,
  │                       Playwright E2E, visual and a11y (turbo --affected);
  │                       cross-site suite when either app or a shared package changed
  ├─ AI Guardrails        code changes need test changes (scripts/check-pr-tests.mjs)
  ├─ Coverage Report      unit coverage, PR comment
  ├─ Performance Audit    Lighthouse CI per app and device in parallel (PRs: English pages, 1 run)
  ├─ A11y Audit           axe audit (turbo --affected)
  ├─ CodeQL               always runs (the required CodeQL check needs an upload)
  └─ Vercel previews      one per app, each only if that app is affected (turbo ls --affected)

Push to main
  ├─ The same checks, every workspace
  └─ Vercel production    one job per app, each only if that app is affected since the
                          previous main commit (deploys anyway if that check fails)
  ↓
Live at opa.so and consulting.opa.so
```

**Turborepo affected runs.** On PRs, Turborepo tasks run with `--affected` against `origin/main`: the changed workspaces and everything that depends on them. On `main`, every task runs. Remote Cache is on Vercel, through `TURBO_TOKEN` and `TURBO_TEAM`.

**Environment variables (Vercel, opa.so only; consulting.opa.so has none):**

- `NEXT_PUBLIC_FORMSPREE_KEY` - Formspree form ID
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` - Cloudflare Turnstile site key
- `TURNSTILE_SECRET_KEY` - Cloudflare Turnstile secret (server-side)
- `SENTRY_DSN` - Sentry DSN for server/edge runtime
- `NEXT_PUBLIC_SENTRY_DSN` - Sentry DSN for client-side (public)
- `SENTRY_ENVIRONMENT` - Environment label (development/preview/production)
- `SENTRY_AUTH_TOKEN` - Sentry auth token for source map uploads
- `SENTRY_ORG` - Sentry organization slug
- `SENTRY_PROJECT` - Sentry project slug
- `SENTRY_TRACES_SAMPLE_RATE` - Server-side performance sampling rate (optional; unset means server tracing is off, see `lib/sentry-config.ts`)

See [`docs/SENTRY_SETUP.md`](./SENTRY_SETUP.md) for detailed Sentry configuration instructions.

## Directory Structure

### Project Organization

Paths below are inside `apps/opa-so/`.

```mermaid
graph TD
    Root["/"]

    subgraph App["app/ (Next.js App Router)"]
        Layout["layout.tsx<br/>(Root layout + providers)"]
        Lang["[lang]/<br/>(Locale routes)"]
        LangLayout["[lang]/layout.tsx"]
        LangPage["[lang]/page.tsx<br/>(About page)"]
        CV["[lang]/cv/page.tsx"]
        Policies["[lang]/accessibility/<br/>[lang]/privacy-policy/<br/>etc."]
        APIRoutes["api/contact/route.ts<br/>api/content/[slug]/route.ts"]
        Components["components/<br/>(Shared UI)"]
    end

    subgraph Content["content/ (Markdown + JSON)"]
        EN["en/<br/>(English content)"]
        ES["es/<br/>(Spanish content)"]
        ENAbout["about.md<br/>cv.md<br/>cv.json<br/>policies..."]
        ESAbout["about.md<br/>cv.md<br/>cv.json<br/>policies..."]
    end

    subgraph Lib["lib/ (Utilities)"]
        I18n["i18n/<br/>(Locale detection)"]
        SEO["seo.ts<br/>(Metadata helpers)"]
        ErrorLog["error-logging.ts<br/>(Sentry integration)"]
        RateLimit["rate-limit.ts"]
        Markdown["markdown-components.tsx"]
        CvSchema["cv.ts<br/>(CV schema)"]
    end

    subgraph Test["test/ (Testing)"]
        Unit["unit/<br/>(Vitest)"]
        E2E["e2e/<br/>(Playwright)"]
        Visual["visual/<br/>(Playwright screenshots)"]
    end

    subgraph Docs["docs/ (Governance)"]
        ADR["adr/<br/>(Architecture decisions)"]
        Standards["ENGINEERING_STANDARDS.md<br/>ARCHITECTURE.md<br/>etc."]
    end

    Root --> App
    Root --> Content
    Root --> Lib
    Root --> Test
    Root --> Docs

    App --> Layout
    App --> Lang
    App --> APIRoutes
    App --> Components
    Lang --> LangLayout
    Lang --> LangPage
    Lang --> CV
    Lang --> Policies

    Content --> EN
    Content --> ES
    EN --> ENAbout
    ES --> ESAbout

    Lib --> I18n
    Lib --> SEO
    Lib --> ErrorLog
    Lib --> RateLimit
    Lib --> Markdown
    Lib --> CvSchema

    Test --> Unit
    Test --> E2E
    Test --> Visual

    Docs --> ADR
    Docs --> Standards

    style App fill:#fff4e6
    style Content fill:#e1f5ff
    style Lib fill:#f0f0f0
    style Test fill:#ffe6f0
    style Docs fill:#e6ffe6
```

**Text representation:**

```
app/
├── layout.tsx               # Root layout with providers and Sentry
├── [lang]/                  # Locale-specific routes (en, es)
│   ├── layout.tsx          # Locale layout wrapper
│   ├── page.tsx            # About page (reads content/[locale]/about.md)
│   ├── cv/
│   │   └── page.tsx        # CV page (reads frontmatter from content/[locale]/cv.md and JSON from content/[locale]/cv.json)
│   ├── accessibility/
│   │   └── page.tsx        # Accessibility statement
│   ├── cookie-policy/
│   │   └── page.tsx        # Cookie policy
│   ├── privacy-policy/
│   │   └── page.tsx        # Privacy policy
│   ├── tech-stack/
│   │   └── page.tsx        # Tech stack documentation
│   └── technical-governance/
│       └── page.tsx        # Technical governance documentation
├── api/
│   ├── contact/
│   │   └── route.ts        # Contact form API route
│   └── content/
│       └── [slug]/
│           └── route.ts    # Content API (legacy)
├── components/             # Shared UI components
│   ├── ContactDialog.tsx   # Contact form modal
│   ├── ErrorBoundary.tsx   # React error boundary
│   ├── Header.tsx          # Site header
│   ├── Footer.tsx          # Site footer
│   ├── LanguageToggle.tsx  # Language switcher
│   ├── LocaleProvider.tsx  # Locale context provider
│   └── ...
└── config/
    └── cv.ts               # CV configuration

content/
├── en/                     # English content (source)
│   ├── about.md
│   ├── cv.md                # Frontmatter (name, title, slug, tagline)
│   ├── cv.json              # Structured CV JSON data
│   ├── accessibility.md
│   ├── cookie-policy.md
│   ├── privacy-policy.md
│   ├── tech-stack.md
│   └── technical-governance.md
└── es/                     # Spanish translations (auto-generated)
    └── ...                 # (mirrors en/ structure)

i18n/
├── en/
│   └── ui.json             # English UI strings
└── es/
    └── ui.json             # Spanish UI strings (auto-generated)

lib/
├── i18n/                   # i18n utilities
│   ├── index.ts
│   ├── locales.ts
│   ├── getTranslations.ts
│   └── useTranslations.ts
├── seo.ts                  # SEO utilities & metadata
├── error-logging.ts        # Sentry integration
├── rate-limit.ts           # Rate limiting logic
├── markdown-components.tsx # Shared ReactMarkdown components
└── cv.ts                   # CV schema (Zod, plain text only)

styles/
└── globals.css             # Design tokens & global styles

test/
├── unit/                   # Vitest unit tests
└── e2e/                    # Playwright E2E tests
```

## Performance Optimization

- **Static Generation**: About/CV pages statically generated at build time
- **Image Optimization**: Next.js Image component with automatic WebP conversion
- **Code Splitting**: Automatic route-based code splitting
- **Font Optimization**: Self-hosted variable fonts with `font-display: swap`
- **CSS Optimization**: Tailwind CSS purges unused styles
- **Edge Caching**: Static assets cached at CDN edge
- **Lazy Loading**: Components lazy-loaded where appropriate
- **Analytics**: Vercel Speed Insights for Core Web Vitals monitoring

**Core Web Vitals targets:**

- LCP (Largest Contentful Paint): < 2.5s
- FID (First Input Delay): < 100ms
- CLS (Cumulative Layout Shift): < 0.1

## Decision Trees for Common Tasks

### Where should I add shared code?

```
Will more than one app use it?
  ├─ YES: A package under packages/ (import it as @opaso/<name>);
  │       list any package it needs in its allow list (ADR-0005)
  └─ NO: Keep it in the app (apps/<app>/lib or apps/<app>/app/components)
```

### Where should I add a new page?

```
Is the page locale-specific (needs /en/ and /es/ versions)?
  ├─ YES: Add under app/[lang]/[page]/page.tsx + content/[locale]/[page].md
  └─ NO: Check if it's an API/system endpoint, or policy/static page

Is it a policy page (privacy, cookies, accessibility)?
  ├─ YES: Create content/[locale]/[policy-name].md + app/[lang]/[policy-name]/page.tsx
  │       Page reads and renders markdown with ReactMarkdown
  └─ NO: Is it dynamic content from an API or database?
         └─ NO: Probably static content (like /tech-stack/) → use SSG with app/[lang]/[slug]/page.tsx

Is it an API route (not a page)?
  ├─ YES: Create app/api/[route]/route.ts
  │       Include Zod schema validation and error logging
  └─ NO: It's a public page

Does the page need metadata (OG images, title, description)?
  ├─ YES: Export metadata from page.tsx or layout.tsx
  │       For OG images: create app/[lang]/[page]/opengraph-image.tsx
  │       Ensure opengraph-image.tsx accepts params: Promise<{ lang: Locale }> for locale-awareness
  └─ NO: Let default metadata from root layout apply
```

### Where should I add UI logic?

```
Is it a reusable visual component (Button, Card, Modal)?
  ├─ YES: Create app/components/[ComponentName].tsx (accept all config via props)
  │       No business logic, pure UI + event handlers
  └─ NO: Is it specific to one page?
         ├─ YES: Can colocate in app/[lang]/[page]/ directory
         └─ NO: Check if it's a layout component

Is it a pure function (no React, string transformations, data formatting)?
  ├─ YES: Place in lib/[category]/[function-name].ts
  │       Export type definitions and use for props
  └─ NO: Is it data fetching or external service calls?
         ├─ YES: lib/services/[service-name].ts or app/api/ route handler
         └─ NO: Is it state management or a custom hook?
                └─ Create app/hooks/use[HookName].ts or lib/hooks/
```

### When do I need to update sdd.yaml?

```
Did I add a new architecture boundary or system component?
  ├─ YES: Update architecture.boundaries in sdd.yaml + this document (ARCHITECTURE.md)
  └─ NO: Continue

Did I add a new tech choice or dependency with production impact?
  ├─ YES: Document in stack section (version, justification, alternatives considered)
  └─ NO: Continue

Did I change a critical flow (contact, content rendering, auth)?
  ├─ YES: Update critical-flows or contact-flow in sdd.yaml
  └─ NO: Continue

Did I add a requirement that affects testing, linting, or CI/CD?
  ├─ YES: Update expectations.ci or expectations.testing
  └─ NO: You probably don't need to update sdd.yaml
```

### When do I need to add tests?

```
Did I add a new route (page or API)?
  ├─ YES: Add Playwright E2E test under test/e2e/
  │       Test happy path (200), error cases, and locale variants if applicable
  └─ NO: Is it a new component?
         ├─ YES: Add Vitest unit test under test/unit/
         │       Test props, event handlers, accessibility, error states
         └─ NO: Is it a utility function?
                ├─ YES: Add Vitest unit test
                │       Test valid inputs, edge cases, error cases
                └─ NO: Consider if it's internal logic worth testing
```

### How do I handle i18n (localization)?

```
Is the content user-facing text?
  ├─ YES: Never hardcode English; use locale from [lang] route param or LocaleProvider
  │       For UI strings: use getTranslations(locale) from lib/i18n/
  │       For pages: read content/[locale]/ files based on lang param
  │       For metadata: generate per-locale in metadata export or opengraph-image.tsx
  └─ NO: Is it a route or URL?
         ├─ YES: Always use /[lang]/... pattern, never hardcode /en/ or /es/
         └─ NO: Error messages or logging should have English default

Do I have a new metadata route (opengraph image, RSS feed, etc.)?
  ├─ YES: Make it locale-aware by accepting params: Promise<{ lang: Locale }>
  │       Example: app/[lang]/opengraph-image.tsx
  │       Render translated content based on lang param
  └─ NO: You're good
```

## Related Documentation

- **[ADR Directory](./adr/README.md)** — Architecture Decision Records with context and rationale
- **[AI_AGENT_GUIDE.md](./AI_AGENT_GUIDE.md)** — AI agent quick reference (commands, patterns, constraints)
- **[README.md](../README.md)** — Setup instructions and quick start
- **[ACCESSIBILITY.md](./ACCESSIBILITY.md)** — Accessibility strategy
- **[SEO_GUIDE.md](./SEO_GUIDE.md)** — SEO implementation
- **[SECURITY_POLICY.md](./SECURITY_POLICY.md)** — Security headers and defense-in-depth
- **[ERROR_HANDLING.md](./ERROR_HANDLING.md)** — Error handling and observability
- **[CONTRIBUTING.md](../CONTRIBUTING.md)** — Development workflow and standards
