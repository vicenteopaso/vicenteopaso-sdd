# Engineering Standards

This document captures the engineering intent for this repository. It is a **north-star** standard: some items are fully implemented today, and others are aspirational or on the backlog. Governance docs, architecture docs, and tooling should align to these principles.

## 0. Documentation-First & SDD Alignment

- Supremacy: `docs/CONSTITUTION.md` is the highest-precedence governance document.
- Source of truth: the machine-readable SDD at `../sdd.yaml` defines principles, boundaries, and CI expectations within the constraints of the Constitution.
- Documentation-first workflow: update the SDD and relevant docs before (or alongside) code for changes that affect architecture, cross-cutting concerns, or developer workflows.
- Solution-agnostic intent: standards describe principles and outcomes; specific tools and frameworks may change. If the implementation changes, these principles remain and the SDD should be updated.
- Definition of Done includes: docs updated, SDD aligned, and templates (issues/PR) respected.
- **Forbidden patterns**: See [Forbidden APIs and Patterns](./FORBIDDEN_PATTERNS.md) for security-critical and quality-related patterns that must be avoided in all code contributions.

## 1. Architectural Foundations _(partially implemented)_

### 1.1 Core Architecture Principles

- Modular, component-based architecture (React/Next.js).
- Separation of concerns between UI, data, configuration, build pipeline, and infrastructure.
- DRY, SOLID, and Clean Architecture principles applied to UI and backend code where practical.
- Single Source of Truth for configuration and content.
- Prefer server-side rendering (SSR) or static generation (SSG) for performance and SEO.
- Composable architecture built from:
  - Components
  - Layouts
  - Content models (markdown + Zod-validated frontmatter today; CMS-ready in the future)
  - Utilities/services layer

### 1.2 Content Architecture

- Content abstraction via markdown + gray-matter, validated with a Zod schema in `lib/content.ts` (headless CMS-compatible later).
- Structured content models with clear schemas and versioning.
- Internationalization-ready (i18n pipeline can be added even if English-only for now).

## 2. Frontend Engineering Standards _(largely implemented)_

### 2.1 Code Quality

- ESLint configured with at least:
  - Stylistic rules
  - Accessibility rules (via `eslint-plugin-jsx-a11y`)
  - Security-focused rules (via `eslint-plugin-security`)
  - Import ordering (via `eslint-plugin-simple-import-sort`)
  - **AI Guardrails** for safe AI-assisted development:
    - Type safety (`@typescript-eslint/no-explicit-any`, `@typescript-eslint/consistent-type-imports`)
    - Event handler safety (`@typescript-eslint/no-misused-promises`)
    - Centralized logging (`no-console` with exceptions for `lib/error-logging.ts`)
    - React best practices (`no-restricted-globals` for DOM access)
    - Banned patterns (`no-restricted-syntax` for `any` casts)
    - See [AI_GUARDRAILS.md](./AI_GUARDRAILS.md) and [FORBIDDEN_PATTERNS.md](./FORBIDDEN_PATTERNS.md) for details
- Prettier formatting enforced.
- TypeScript end-to-end (TS/TSX only).
- Strict TypeScript mode.
- TypeScript 7 type-checks (`tsc`, from the `@typescript/native` alias). The `typescript` package name is aliased to `@typescript/typescript6`, because `typescript-eslint` and `next build` need the TypeScript 6 API. Remove both aliases once those tools support TypeScript 7.
- Absolute imports and path aliases for core modules.
- Modular architecture directories:
  - `app/`
  - `components/`
  - `layouts/` (if/when introduced)
  - `lib/`
  - `styles/`
  - `content/`

### 2.2 Component Engineering

- Components should be documented via markdown files in `docs/components/` (see [Component Catalog](./components/README.md)).
- Each component documentation should include:
  - Purpose and use cases
  - Props/API reference with types
  - Usage examples
  - Accessibility features and keyboard interactions
  - Design tokens and theming
  - Testing notes and coverage
- Reusable design tokens for spacing, colors, typography, breakpoints, radii, and shadows.
- Composition over inheritance.
- No ad-hoc inline styles; prefer Tailwind or structured CSS.
- Components expose meaningful, typed prop interfaces.
- No dead code; CI and code review should push towards continuous cleanup.

## 3. Accessibility (A11y) _(implemented and enforced in CI)_

### 3.1 WCAG Standards

- Target **WCAG 2.1 AA** as a minimum.
- Proper semantic HTML (headings, lists, landmarks).
- Landmarks defined (`header`, `nav`, `main`, `footer`, etc.).
- Full keyboard navigability (tab order, focus visible, no traps).
- ARIA attributes used only when necessary and correctly.
- Color contrast at least 4.5:1 for body text and critical UI.
- ALT text on all images (or explicit `alt=""` for decorative images).
- A visible skip-to-content link.

### 3.2 Automated Testing

- Accessibility linting via `eslint-plugin-jsx-a11y`.
- A11y checks in CI (custom scripts, axe, or equivalent) for key flows.
- Lighthouse accessibility baseline ≥ 90 on core pages, **enforced in CI** via the `lighthouse-ci.yml` workflow (target: ≥ 95).
- Additional accessibility-specific assertions enforced in `lighthouserc.js`:
  - Color contrast (currently warning - needs improvement)
  - HTML language attribute (error)
  - Meta viewport (error)
  - Document title (error)
  - Link text clarity (error)
- **Known accessibility issues**:
  - Color contrast ratios need improvement in some UI components
  - This is tracked via Lighthouse warnings and will be addressed incrementally

## 4. Security Hardening _(partially implemented; see SECURITY_POLICY and CI security workflows)_

### 4.1 Runtime Security

- HTTPS with modern TLS (enforced by the hosting platform).
- HSTS enabled.
- No mixed content.
- Content Security Policy (CSP) configured, with intent to evolve towards:
  - `default-src 'self'`
  - Tight `img-src` whitelist
  - Strict `script-src` (nonce/`strict-dynamic`) as tooling allows
- XSS protection:
  - Avoid `dangerouslySetInnerHTML` where possible.
  - When HTML injection is required, sanitize beforehand.

### 4.2 Build-Time Security

- Dependency vulnerability checks in CI (e.g., `pnpm audit`, CodeQL).
- Dependabot (or equivalent) enabled for dependency and workflow updates.
- Prefer well-maintained and reputable packages; verified publishers when available.
- **Secrets scanning** in CI: Automated detection of hardcoded secrets, API keys, tokens, and credentials.
  - Runs via `scripts/scan-secrets.mjs` on every PR.
  - ESLint rules (`no-restricted-syntax`) flag common secret patterns.
  - Blocks merges if potential secrets are detected.

### 4.3 Authentication (If Applicable)

- No public tokens in client bundles.
- Sensitive values provided via encrypted environment variables (e.g., Vercel env).
- **Never commit secrets to the repository** - enforced by automated scanning.
- All API keys, tokens, and credentials must use environment variables.
- Client-side variables (`NEXT_PUBLIC_*`) are public - only use for non-sensitive data.
- API routes protected as appropriate (input validation, rate limits, bot protection, edge protections).
- See **[docs/SECURITY_POLICY.md](./SECURITY_POLICY.md)** for comprehensive secrets handling guidance.

### 4.4 Runtime Guardrails _(implemented)_

- Runtime assertions (`assertNever`, `invariant`) to prevent silent failures and enforce invariants.
- ESLint rules to flag empty catch blocks and encourage structured error handling.
- Structured error logging with `logError()` and `logWarning()` for observability.
- See [Error Handling](./ERROR_HANDLING.md) and [AI Guardrails](./AI_GUARDRAILS.md) for detailed guidelines.

## 5. Testing Strategy _(implemented: >90% coverage maintained and enforced)_

### 5.1 Testing Philosophy

- Multi-layered approach: unit, integration, E2E, and visual regression tests
- High confidence: Catch regressions before production
- Fast feedback: Tests run quickly in development
- Maintainable: Tests don't break with refactoring
- **Coverage enforcement**: CI fails if coverage drops below thresholds

### 5.2 Test Coverage Thresholds (Enforced in CI)

**Hard requirements** enforced in both `ci.yml` and `coverage.yml` workflows:

- **Lines**: ≥90%
- **Statements**: ≥90%
- **Branches**: ≥90%
- **Functions**: ≥90%

**Purpose**: Prevents AI-generated code and manual changes from having high pass rates but low actual test coverage. Coverage gates ensure every change is tested, not just syntactically correct.

**Configuration**: Each workspace defines its thresholds in its own `vitest.config.ts`, ratcheted above the 90% floor (opa.so: 98/98/93/98; consulting.opa.so: 100% lines and branches, 99% statements and functions), enforced via `pnpm coverage` in CI. Run `pnpm coverage` locally to check current coverage percentages.

### 5.3 Coverage by Test Type

- **Unit/Integration tests**: Enforced thresholds (lines: 90%, statements: 90%, branches: 90%, functions: 90%)
- **E2E tests**: All critical user journeys covered
- **Visual regression**: All pages and key component variants
- **Type safety**: 100% via TypeScript strict mode

### 5.4 Testing Stack

- **Unit tests**: Vitest + React Testing Library
- **E2E tests**: Playwright (headless browser automation)
- **Visual regression**: Playwright built-in screenshot comparison
- **Type checking**: TypeScript compiler (`tsc --noEmit`)
- **Linting**: ESLint with security and accessibility plugins
- **Accessibility audits**: Custom script + Lighthouse CI

### 5.5 Test Requirements

- **All new features must include tests** to maintain coverage thresholds
- All bug fixes must include regression tests
- UI changes require visual regression test baseline updates
- Critical flows must have E2E coverage:
  - Contact form submission
  - CV page navigation and download
  - Theme switching
  - Policy page rendering
- **Coverage enforcement**: PRs will fail CI if coverage drops below thresholds

### 5.6 Visual Regression Testing

- **Strategy**: Playwright-based screenshot comparison (no Storybook required)
- **Rationale**: Lightweight, no additional services, works with existing infrastructure
- **Coverage**: All primary pages (Homepage, About, CV, policy pages) tested in light mode, dark mode, and mobile viewport (375×667px); key components tested across themes
- **Baseline management**: Screenshots stored in git, updated with `--update-snapshots`
- **CI integration**: Visual tests run on all PRs, diffs uploaded as artifacts
- **Responsive testing**: Mobile viewport tests ensure consistent responsive design across all pages

See [Testing Guide](./TESTING.md) and [Visual Regression Testing](./VISUAL_REGRESSION_TESTING.md) for detailed documentation.

## 6. Performance & Web Vitals _(enforced in CI via Lighthouse CI)_

### 6.1 Core Web Vitals Targets

- LCP < 2.5s on primary pages.
- CLS < 0.1.
- INP / interaction latency < 200ms on typical hardware.

### 6.2 Metrics and Optimizations

- Use Next.js image optimization where applicable.
- Static assets cached with long-lived, immutable headers when safe.
- Preload critical assets (fonts, hero imagery) where beneficial.
- Avoid layout shifts via fixed dimensions and predictable layout.
- Code splitting and route-based chunking.
- Rely on tree-shaking and dead-code elimination.

### 6.3 Lighthouse

- **Long-term target** Lighthouse scores of ≥ 95 for all categories
- **Minimum thresholds** (all enforced in CI as errors; mobile performance warns, see below):
  - Performance ≥ 90 (consulting.opa.so: ≥ 95)
  - Accessibility ≥ 90 (consulting.opa.so: 100)
  - Best Practices ≥ 90 (consulting.opa.so: ≥ 95)
  - SEO ≥ 95
- **Enforced in CI**: The `lighthouse-ci.yml` workflow runs Lighthouse audits on every push and PR.
  - **Every prerendered page.** The list comes from the build's prerender manifest, so new pages are audited automatically. Redirect stubs are skipped.
  - **Scope by event.** On `main`, every page in both locales, median of 3 runs. On PRs, the English pages only, 1 run each: the Spanish pages share their templates, and this keeps the required check at about 5 minutes instead of 24. Set by `LIGHTHOUSE_LOCALES` and `LIGHTHOUSE_RUNS` (`packages/config/lighthouse.cjs`).
  - **Warm-up audit on PRs.** The first audit of a job runs on a cold Chrome and a cold server, and its mobile Total Blocking Time was up to 1.4 s where later runs of the same page measured under 0.1 s. With 1 run per page, the first page is audited once more before the rest, under `?lhci-warmup`; no assertion matches that URL and the PR summary leaves it out. On `main`, assertions use the best of the 3 runs (Lighthouse CI's default), so no warm-up is added.
  - **Per app, desktop and mobile**, in parallel jobs (opa.so and consulting.opa.so, each skipped when a PR doesn't affect it). The "Performance Audit" job (a required check) passes only if all pass. Mobile uses Lighthouse's default mobile profile: emulated phone, simulated slow 4G, 4x CPU slowdown.
  - The build fails when any category score drops below its minimum on any page or device.
  - `noindex` pages (detected from their HTML) skip the SEO category and `is-crawlable`, which can't pass by design.
- **Known issues to address**:
  - Color contrast ratios need improvement across the site
  - Best practices score impacted by third-party scripts (analytics, error tracking)
  - Performance optimizations for policy pages needed
- Core Web Vitals budgets fail the build on any page, per device (desktop / mobile), in `lighthouserc.js`:
  - First Contentful Paint (FCP) ≤ 2000 / 1800 ms
  - Largest Contentful Paint (LCP) ≤ 2500 / 2500 ms
  - Cumulative Layout Shift (CLS) ≤ 0.1 / 0.1
  - Total Blocking Time (TBT) ≤ 300 / 200 ms
  - Speed Index ≤ 3000 / 3400 ms
- **Planned: enforce mobile performance score and LCP (currently warnings).**
  Both were enforced and reverted because they blocked the PR that
  introduced mobile audits. On the CI runner (2026-11-29, Lighthouse
  default mobile profile):
  - LCP was 2.9–4.0 s on all 18 pages against the 2.5 s budget. It's about
    3.1–3.3 s even on plain text pages, so the cost is in the baseline
    loading path, not one heavy page.
  - The performance score was 87–88 on `/`, `/cv` and the article page.
  - Every other mobile assertion passes and is enforced: accessibility,
    best practices, SEO, FCP, CLS, TBT and Speed Index.

  To implement it:

  1. Find what holds back the mobile LCP element. Candidates: render-blocking
     CSS, the font preloads competing with it, and the main JS bundle.
  2. Fix that until every page's mobile LCP is ≤ 2.5 s and its score ≥ 90
     in CI.
  3. Remove `mobileGap` in `lighthouserc.js`, so both assertions are errors
     on mobile too.

- Reports are uploaded as GitHub Actions artifacts and to temporary public storage for easy review.
- PRs automatically receive a comment with Lighthouse scores for all audited pages.

## 7. SEO & Discoverability _(implemented for current routes)_

### 7.1 Technical SEO

- Per-page titles and meta descriptions.
- Canonical URLs.
- Open Graph metadata.
- Twitter cards.
- `sitemap.xml` and `robots.txt` with correct directives.
- Clean, descriptive URL structure.
- JSON-LD structured data (Person/Profile, Website, and other types as appropriate).

### 7.2 Content SEO

- Descriptive H1/H2 hierarchy per page.
- Clear, scannable paragraphs and bullet lists.
- Thoughtful keyword usage without keyword stuffing.

## 8. Observability & Monitoring _(implemented: Vercel Analytics/Speed Insights + Sentry)_

### 8.1 Logging & Analytics

- Privacy-respecting analytics (e.g., Vercel Analytics plus any chosen 3rd-party tracking that meets privacy constraints).
- Basic traffic dashboards and referrer insights.
- Ability to see top pages and engagement.

### 8.2 Performance & Error Monitoring

- Real-time Core Web Vitals via Vercel Speed Insights.
- Error tracking via Sentry (client + server) with grouping, breadcrumbs, and replay.

### 8.3 Build & Deployment Monitoring

- CI build logs for each PR and push.
- Preview deployments per PR (Vercel).
- Optional Lighthouse CI or periodic Lighthouse checks.

## 9. Reliability & Operations _(implemented via GitHub Actions + Vercel)_

### 9.1 Deployment

- Continuous Deployment via GitHub → Vercel.
- Branch protection on `main`.
- Per-PR preview environments.
- Zero-downtime rollouts using Vercel’s model.

### 8.2 CI/CD

- GitHub Actions workflows for at least:
  - Lint
  - Typecheck
  - Unit tests
  - E2E tests
  - Security/a11y checks
- PR templates with checklists covering:
  - Accessibility
  - SEO
  - Security
  - Responsive layout
  - Tests
- Code Review Checklist (`docs/REVIEW_CHECKLIST.md`) for comprehensive review guidance covering error handling, security, a11y, SEO, performance, i18n, testing, and code quality

### 8.3 Uptime

- Uptime monitoring via Vercel or an external service (e.g., UptimeRobot) if/when warranted.

## 10. Design System Standards _(partially implemented via Tailwind tokens and shared components)_

### 10.1 Design Tokens

- Centralized tokens for:
  - Color palette
  - Typography scale
  - Spacing scale
  - Radii and shadows

### 10.2 Component Guidelines

- Consistent patterns for:
  - Buttons
  - Cards
  - Navigation
  - Typography
  - Forms

### 10.3 Documentation

- Living documentation in `docs/components/` for all key components and design tokens.
- Markdown-based component documentation provides:
  - Clear API reference with typed props
  - Usage examples and patterns
  - Accessibility guidelines
  - Integration with design system tokens
  - Testing and coverage information
- See [Component Catalog](./components/README.md) for the full component index.
- Component documentation should be updated whenever component APIs change.

## 11. Governance & Documentation _(implemented: README, ARCHITECTURE, CONSTITUTION, CONTRIBUTING, SECURITY, ERROR_HANDLING, etc.)_

### 11.1 Project Documentation

- `README.md` with:
  - Overview
  - Architecture overview
  - Folder structure
  - Local development setup
  - Deployment flow
- `CONTRIBUTING.md` for contribution workflow and expectations.
- `docs/CONSTITUTION.md` for engineering governance.
- `docs/AI_GUARDRAILS.md` for AI-assisted development rules and review checklist.
- `SECURITY` policy document.
- Additional docs for SEO, accessibility, error handling, release process, etc.
- Public-facing governance and policy pages (`/accessibility`, `/tech-stack`, `/technical-governance`, `/cookie-policy`, `/privacy-policy`) render markdown via a shared ReactMarkdown components map in `lib/markdown-components.tsx` to keep typography and semantics consistent.

### 11.2 Architecture Documentation

- High-level architecture description (`docs/ARCHITECTURE.md`).
- Additional diagrams (component, content model) may be added over time.

## 12. Developer Experience & Tooling _(implemented and evolving)_

### 12.1 Local Development

- `pnpm` as the package manager.
- Auto-format on save in editor configuration.
- Git hooks via Husky + lint-staged.

### 12.2 Automation

- Code formatting on commit.
- Auto-deploy on merge to `main`.
- Automated dependency updates (Dependabot).
- Automated tests and checks in CI.

## 13. Privacy, Legal, and Compliance _(partially implemented; privacy policy and policies live in `content/` and docs)_

### 13.1 Privacy & GDPR

- Cookie banner only if and when cookies or non-essential tracking are used.
- Privacy policy page describing data collection and retention.
- Minimal data collection aligned with user expectations.

### 13.2 Accessibility Statement

- Optional accessibility statement documenting the target WCAG level and known limitations.

## 14. Future-Ready Considerations _(backlog / aspirational)_

### 14.1 Infrastructure Trends

- Edge runtime and Server Actions (Next.js) where they add clear value.
- OG image automation via Vercel OG routes.
- Selective use of WebAssembly or AI-assisted features where appropriate.

### 14.2 Content & Branding Trends

- MDX with interactive components for richer content.
- Dark mode as a first-class theme.
- Motion-reduced animations for users who prefer reduced motion.
- OG image automation pipeline to keep previews on-brand.

---

This document is intentionally broad: it encodes **intent**. When reality diverges (for example, missing tooling or checks), treat that as backlog or future work and update both the code and this file when the gap is closed.
