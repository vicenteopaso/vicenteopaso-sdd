# Tasks: monorepo conversion and consulting.opa.so

**Status**: Proposed (phase 1, awaiting owner approval)

Each task names the requirement it serves (IDs from [spec.md](./spec.md)). A phase is done when every box is ticked, CI is green, and you have approved the PR. Tasks are ticked in the PR that completes them.

## Phase 1: spec and plan

- [x] T1.1 Study governance, i18n, theming, preferences, analytics, headers, CI, Lighthouse, Profile API, `llms.txt`; record in spec §2
- [x] T1.2 Add the design references to `docs/design-reference/consulting/`
- [x] T1.3 Write `spec.md`, `plan.md`, `tasks.md`
- [x] T1.4 Open the out-of-scope issues, labelled `next` (spec §8): #495–#500; add `next`, `needs-native-review` and `architecture-change` to `.github/labels.yml`
- [x] T1.5 Owner approves the spec, including D-01 to D-13

## Phase 2: monorepo conversion

- [x] T2.1 Extend the existing visual suite to one policy page and the 404 (EN, light and dark, 360 px and 1280 px), on today's tree (INV-01, D-08)
- [x] T2.2 Response snapshot test: status, headers and bodies of the routes in spec §7.1, on today's tree (INV-04)
- [x] T2.3 `git mv` the app to `apps/opa-so`, alone in one commit (MONO-01)
- [x] T2.4 Workspaces, `turbo.json`, root scripts, Remote Cache (MONO-02)
- [x] T2.5 `packages/config`: ESLint, tsconfig, Prettier, Vitest, Playwright, Lighthouse bases (MONO-03)
- [x] T2.6 Path fixes: `turbopack.root`, `outputFileTracingRoot`, tsconfig paths, `check-pr-tests.mjs`, `validate-links.mjs`, `translate.mjs`, knip, Dependabot, workflow path filters
- [x] T2.7 Affected-only CI with unchanged job names (MONO-04, MONO-07)
- [x] T2.8 `vercel.yml`: `opa-so` job gated by `turbo-ignore` (MONO-05, D-07); done with `turbo ls --affected`, see ADR-0005
- [x] T2.9 Dependency-boundary lint rule and its test (MONO-03)
- [x] T2.10 `sdd.yaml`, `ARCHITECTURE.md`, `DEPLOYMENT.md`, `README.md`, ADR index (MONO-06)
- [x] T2.11 ADR-0005
- [x] T2.12 Response snapshots unchanged on the preview; any visual difference shown in the PR (INV-01 to INV-04). Checked against production opa.so: same status, headers and bodies on all 15 checks, apart from what Vercel adds to previews (`x-robots-tag: noindex`, the Sentry environment) and the production firewall's 403 on `/wp-admin` (the app's 404 is unchanged); no visual difference (CI visual suite)
- [x] T2.13 You change the Vercel Root Directory (plan §5), then the preview is checked

## Phase 3: shared packages

- [x] T3.1 `packages/tokens`: one token set for both apps; move tokens and the colour literals listed in spec §2.4, values unchanged (STYLE-01)
- [x] T3.2 Lint rule and test: no hex, `rgb()` or `hsl()` outside `packages/tokens` (PAGE-05)
- [x] T3.3 `packages/ui`: shared CSS, header shell, footer, `ThemeProvider` (`next-themes`), toggles, language switch, section marker, contents index, stat strip (STYLE-01, STYLE-02)
- [x] T3.4 `packages/i18n`: locales, Accept-Language parsing, redirect decision, hreflang helpers (ROUTE-01, ROUTE-03)
- [x] T3.5 `packages/preferences`: shared theme, contrast and language cookies, domain derivation (D-04), migration (PREF-01, PREF-02, D-02)
- [x] T3.6 `next-themes` cookie bridge and the contrast script reading `opaso-contrast`; same behaviour, no flash (PREF-03, D-03)
- [x] T3.7 `packages/identity` (D-11)
- [x] T3.8 Security-header base in `packages/config`; opa.so headers byte-identical (SEC-01)
- [x] T3.9 Tests: cookie attributes per host, every migration path, blocked storage, bridge order, no flash before paint
- [x] T3.10 ADR-0006, ADR-0007; update `DESIGN_SYSTEM.md` and the cookie policy's storage list (copy for your approval)
- [x] T3.11 Regression checks pass; intended visual changes shown in the PR with updated baselines (D-08)

## Phase 4: consulting scaffold

- [x] T4.1 `apps/consulting` with `app/[lang]/layout.tsx`, header and footer from `packages/ui`
- [x] T4.2 `proxy.ts`: 307 redirects with query kept, via `packages/i18n` (ROUTE-01, ROUTE-02)
- [x] T4.3 `X-Robots-Tag: noindex, nofollow` on `/(en|es)/rates` (ROUTE-04)
- [x] T4.4 Security headers from the shared base (SEC-01)
- [x] T4.5 `.env.example` stating no variables (SEC-02)
- [x] T4.6 CI: lint, typecheck, unit, build, E2E (redirects, routes, header), axe, Lighthouse
- [x] T4.7 `vercel.yml` `consulting` job; you create the Vercel project (plan §5)
- [x] T4.8 Cross-site test on `opa.test` and `consulting.opa.test`: light, dark and system, High Contrast and language set on each site render on the other (PREF-01, D-04)

## Phase 5: content model

- [x] T5.1 `content/schema.ts` (zod) and build-time validation (CONT-01)
- [x] T5.2 `site.ts` with booking config; build fails on a missing or non-Cal.com URL (CONT-07)
- [x] T5.3 `pricing.ts`: every rate card price, tiers, `publicPrice`, validity, `partnerRate` (CONT-02, CONT-03)
- [x] T5.4 `en/home.ts`, `en/rates.ts`, word for word from the references
- [x] T5.5 Pricing consistency test (CONT-05)
- [x] T5.6 Booking resolution test: each locale and page → the right URL (BOOK-01)
- [x] T5.7 ADR-0010

## Phase 6: landing page (EN)

- [x] T6.1 Sections 1–11 in order, semantic HTML, fluid (PAGE-01, PAGE-03, PAGE-04)
- [x] T6.2 Booking link component: real link, embed on first click, theme passed, plain link in High Contrast (BOOK-02, BOOK-03)
- [x] T6.3 Check Cal.com embed docs for booking tagging and origins; record in the ledger (BOOK-04, BOOK-05, A-05 to A-07)
- [x] T6.4 Fallback email beside each booking button (BOOK-06)
- [x] T6.5 E2E: anchors, booking `href`, no embed request before click, iframe after click, High Contrast link
- [x] T6.6 Visual tests: four modes, 360 px and 1280 px; axe on all of them (D-05, D-06)
- [x] T6.7 ADR-0009

## Phase 7: rate card (EN)

- [x] T7.1 Sections 1–5 in order; price `<table>` with `<s>` originals and the partner row (PAGE-02, PAGE-03)
- [x] T7.2 Validity and currency box, terms `<dl>`: Payment, Partner rate, Tier, On-site, Access, IP (D-09)
- [x] T7.3 Discovery booking button (BOOK-01)
- [x] T7.4 noindex meta; E2E for meta, header and sitemap absence (ROUTE-04)
- [x] T7.5 Link crawl: no public page on either app links to `/rates`
- [x] T7.6 Partner-rate toggle test removes every partner element on both pages (CONT-04)
- [x] T7.7 ADR-0008

## Phase 8: Spanish, SEO, headers, budgets

- [x] T8.1 `es/home.ts`, `es/rates.ts` (ES-01 to ES-04); PR labelled `needs-native-review`
- [x] T8.2 EN/ES parity test (CONT-06); `translate.mjs` scope test (ES-05)
- [x] T8.3 Metadata, canonical and hreflang per route and locale (SEO-01, SEO-03, ROUTE-03)
- [x] T8.4 OG images with `next/og` from shared tokens and fonts (SEO-01)
- [x] T8.5 JSON-LD `ProfessionalService`, not on the rate card (SEO-02)
- [x] T8.6 Final CSP with only the Cal.com origins needed (BOOK-05)
- [x] T8.7 `sitemap.xml`, `robots.txt`, `llms.txt` (ROUTE-05)
- [x] T8.8 Lighthouse budgets on `/en`, `/es`, `/en/rates` (spec §7.2)
- [x] T8.9 Rate card heading: "Fixed scope." and "Fixed price." on two lines (owner request, 2026-12-07)
- [x] T8.10 Landing page engagements on mobile: one clearly bounded block per engagement, name and price, then duration, then outcome (owner request)
- [x] T8.11 opa.so and consulting.opa.so match above the fold: nav height, hero positions, type and treatment of eyebrow, heading, lede, buttons, contents box and figures strip (owner request; either site may be the reference per element)
- [x] T8.12 Native Spanish review of all ES copy (ES-05): done and approved by the owner, 2026-12-07

## Phase 9: domain and opa.so changes

- [x] T9.1 You add `consulting.opa.so` and the Cloudflare CNAME (plan §5), before this PR merges
- [x] T9.2 opa.so 308 redirects, query kept (OPA-01); E2E for each
- [x] T9.3 Nav, What I do and footer links with UTM parameters (OPA-02, D-12); E2E. The nav item shows from 1024 px: below that the Spanish header has no room
- [x] T9.4 `llms.txt` and Profile API entries (OPA-03)
- [x] T9.5 Proposed EN and ES copy for every new string, in the PR (OPA-04)
- [x] T9.6 Cookie and privacy policy changes, marked for legal review (OPA-05)
- [x] T9.7 Update `proxy-matcher` literal and its test for the new paths: no change needed, as the redirects are `next.config.mjs` redirects, which run before the proxy; a unit test records this

## Phase 10: public MCP server

- [x] T10.1 `/mcp` Streamable HTTP route (MCP-01)
- [x] T10.2 Tools and resources (MCP-02), reading the landing content only (MCP-03)
- [x] T10.3 Per-IP rate limiting, no argument logging, narrow CORS and CSP (MCP-04)
- [x] T10.4 Contract tests per tool; leak test in both locales; partner-rate toggle test
- [x] T10.5 MCP Inspector CLI test in CI
- [x] T10.6 List in both `llms.txt` files (MCP-05)
- [x] T10.7 ADR-0011

## Definition of done (whole project)

- [ ] opa.so has no unintended changes, apart from phase 9; intended visual changes were shown and approved in their PRs
- [ ] Both apps deploy independently; only affected apps build
- [ ] `/en`, `/es`, `/en/rates`, `/es/rates` live on `consulting.opa.so`; `/` and `/rates` redirect to the right locale; `opa.so/consulting` variants redirect (308)
- [ ] Both apps share one set of tokens, CSS and components; theme (light, dark, system), High Contrast and language choices carry over between the sites
- [ ] Neither app defines its own token values
- [ ] Every consulting price comes from `pricing.ts`; one switch toggles the partner rate
- [ ] Booking opens the right Cal.com event per locale and page, and works without JavaScript
- [ ] All CI gates green; rate card noindexed, out of the sitemap, unlinked; MCP leak test passes
- [ ] Governance docs and ADRs match what was built
