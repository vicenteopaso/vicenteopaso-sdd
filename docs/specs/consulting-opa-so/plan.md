# Plan: monorepo conversion and consulting.opa.so

**Status**: Proposed (phase 1, awaiting owner approval)

**Date**: 2026-12-06

Read [spec.md](./spec.md) first: it records what the repository looks like today, the requirements (IDs such as `PREF-01`) and the decisions that need approval (`D-01` to `D-13`). This plan assumes the recommended defaults.

---

## 1. Target structure

```
.
├── apps/
│   ├── opa-so/                     # today's app, moved with git mv (history kept)
│   │   ├── app/  lib/  content/  i18n/  public/  styles/  test/  scripts/ (app-specific)
│   │   ├── next.config.mjs  proxy.ts  lighthouserc.js  playwright.config.ts  vitest.config.ts
│   │   ├── vercel.json             # git.deploymentEnabled: false
│   │   └── package.json            # "name": "opa-so"
│   └── consulting/
│       ├── app/[lang]/             # page.tsx (landing), rates/page.tsx, layout.tsx, opengraph-image.tsx
│       ├── app/mcp/route.ts        # phase 10
│       ├── content/                # site.ts, pricing.ts, schema.ts, en/*, es/*
│       ├── lib/  test/  public/
│       ├── proxy.ts  next.config.mjs  lighthouserc.js  playwright.config.ts  vitest.config.ts
│       ├── vercel.json  .env.example
│       └── package.json            # "name": "consulting"
├── packages/
│   ├── tokens/        # CSS custom properties (all four modes), TS exports for non-CSS uses (themeColor, manifest, OG palette)
│   ├── ui/            # shared CSS + components: header shell, footer, ThemeProvider, theme and contrast toggles, language switch, section markers,
│   │                  # contents index, stat strip, ruled lists, buttons, contact links, booking link
│   ├── i18n/          # locales, Accept-Language parsing, unprefixed→localized redirect, hreflang helpers
│   ├── preferences/   # shared theme, contrast and language cookies (domain, migration), pre-paint scripts, next-themes bridge
│   ├── identity/      # name, email, LinkedIn, GitHub, site URLs (D-11)
│   ├── legal/         # legal pages' markdown (EN, ES) and loader; each app renders them on its own domain (OPA-05)
│   └── config/        # eslint, tsconfig, prettier, vitest, playwright, lighthouse bases; security-header base
├── docs/
│   ├── adr/  specs/  design-reference/consulting/
│   └── *.md           # governance stays here and covers both apps
├── scripts/           # repo-level scripts (secret scan, version sync, PR test check)
├── .github/           # workflows, dependabot (all workspaces), labels
├── turbo.json
├── pnpm-workspace.yaml
├── package.json       # root: workspace scripts only, no app dependencies
├── sdd.yaml           # gains apps: and packages: sections
└── CHANGELOG.md  README.md  SECURITY.md  ...
```

Package names are workspace-scoped (`@opaso/tokens`, `@opaso/ui` and so on) and private. Packages ship TypeScript source; each app compiles them with `transpilePackages`, so there is no package build step.

### 1.1 Dependency rules (CONSTITUTION-03)

```
apps/*        → packages/*                     (allowed)
packages/ui   → tokens, i18n, preferences, identity
packages/i18n → (none)
packages/preferences → (none)
packages/tokens, identity, config → (none)
packages/legal → i18n
packages/*    → apps/*                         (forbidden)
apps/opa-so   ↔ apps/consulting                (forbidden)
```

An ESLint `no-restricted-imports` rule per workspace enforces it, with a unit test like today's `eslint-config.test.ts`.

---

## 2. Phases

One PR per phase. Every PR: summary, screenshots at 360 px and 1280 px in light and dark, the Assumptions ledger, CI green. I never merge.

Estimates are for me doing the work, excluding your review time.

### Phase 1: spec and plan (this PR)

Docs only: `spec.md`, `plan.md`, `tasks.md`, and the two design references. **Stop for approval.**

### Phase 2: monorepo conversion (~1 day)

1. Extend the existing visual suite to one policy page and the 404 (spec §7.1), and add the response snapshot test (headers, redirects, endpoints), both on today's tree, in the first commit.
2. `git mv` the app into `apps/opa-so` (one commit, nothing else in it, so `git log --follow` and blame stay clean).
3. Add `pnpm-workspace.yaml` `packages:`, `turbo.json`, root scripts, `packages/config` (ESLint, tsconfig, Prettier, Vitest, Playwright, Lighthouse bases).
4. Fix paths: `turbopack.root` and `outputFileTracingRoot` to the repo root, tsconfig `@/*` per app, `check-pr-tests.mjs` code paths (`apps/*/app/`, `apps/*/lib/`, `packages/*/src/`), `validate-links.mjs`, `translate.mjs` (opa-so only), `knip` workspaces, Dependabot directories, `sdd-check` and `security-audit` path filters.
5. CI: same job names; inside each, `turbo run <task> --filter=...[origin/main]` on PRs and unfiltered on `main`. Turborepo Remote Cache via `TURBO_TOKEN` and `TURBO_TEAM`.
6. `vercel.yml`: an `opa-so` job (same behaviour as today) gated by `turbo-ignore opa-so`.
7. Update `sdd.yaml` (`apps:`, `packages:`, boundaries), `ARCHITECTURE.md`, `DEPLOYMENT.md`, `README.md`, ADR index (adds the missing 0002). Write **ADR-0005**.
8. The response snapshot test passes unchanged on the preview; any visual difference is shown in the PR (D-08).

Vercel and GitHub settings: [§5](#5-vercel-github-and-dns-changes-for-you-to-apply). **Stop for approval.**

### Phase 3: shared packages (~2 days)

1. `packages/tokens`: move the `--v3-*` tokens (all four modes) and the legacy tokens still in use from `styles/globals.css`, so there is one token set for both apps (STYLE-01); export TS constants for `themeColor`, the manifest and the OG palette (values unchanged). Add the lint rule and test that fail on any hex, `rgb()` or `hsl()` literal outside `packages/tokens` (spec PAGE-05).
2. `packages/ui`: move the shared CSS (base, typography, nav, footer and the shared parts of `styles/v3/*`) and the components that use it: `BrutalistNav` (as a header shell with slots), `BrutalistFooter` (links as props), `ThemeProvider` (`next-themes`, today's configuration), `ContrastToggle`, the theme toggle, the language switch, `SecHead`, the contents index and the impact strip. App-specific content stays in the app and is passed as props; app-specific CSS stays in the app and uses tokens only (STYLE-01, STYLE-02).
3. `packages/i18n`: `locales`, Accept-Language parsing and the redirect decision from `proxy.ts` as pure functions, plus `localizedAlternates`. `proxy.ts` keeps its bot blocking and matcher, and calls the package.
4. `packages/preferences`: the shared theme, contrast and language cookies with domain derivation (D-04) and migration (D-02); the `next-themes` bridge (D-03); the contrast logic and init script from `lib/contrast.ts`, reading the cookie. Write **ADR-0006**.
5. `packages/identity` (D-11).
6. Write **ADR-0007** (tokens and the colour-literal ban).
7. Regression checks pass; any intended visual change is shown in the PR with updated baselines (D-08). New tests: cookie attributes per host, migration (each old source, both old and new present, storage blocked), the bridge (cookie → `localStorage.theme` before `next-themes` runs, toggle writes the cookie), no flash before paint.

### Phase 4: consulting scaffold (~1 day)

1. `apps/consulting`: Next.js app with `app/[lang]/layout.tsx` (ADR-0004 pattern), header and footer from `packages/ui`, placeholder pages for `/en`, `/es`, `/en/rates`, `/es/rates` that render only the header, footer and an `<h1>` from content.
2. `proxy.ts` with the shared redirect logic; `X-Robots-Tag` on `/(en|es)/rates`.
3. Security headers from `packages/config`, extended later only for Cal.com.
4. CI: the app joins lint, typecheck, unit, build, E2E (redirects, routes, robots header), axe and Lighthouse. `vercel.yml` gets a `consulting` job.
5. `.env.example` saying no variables are needed.

Vercel settings for the new project: [§5](#5-vercel-github-and-dns-changes-for-you-to-apply).

### Phase 5: content model (~4 hours)

`content/schema.ts`, `site.ts` (booking config exactly as in the brief), `pricing.ts`, `en/home.ts`, `en/rates.ts`. Tests: schema validation, the pricing consistency test (CONT-05), the booking resolution test, the partner-rate toggle at data level. Write **ADR-0010** (typed TS content).

### Phase 6: landing page EN (~1 day)

All 11 sections. The booking link component with on-click embed loading (A-05, A-06, A-07 checked against the Cal.com docs). E2E for anchors, booking `href`s, no embed request before click, iframe after click, plain link in High Contrast. Visual tests in four modes and two widths. Write **ADR-0009**.

### Phase 7: rate card EN (~5 hours)

All 5 sections, `<table>` with `<s>` prices, the partner row, the discovery booking button. Tests: noindex meta and header, missing from sitemap, not linked anywhere (a crawl of every public page on both apps), partner-rate toggle removes every element. Write **ADR-0008**.

### Phase 8: Spanish, SEO, headers, budgets (~1 day)

ES copy for both pages (label `needs-native-review`), EN/ES parity test, metadata, `next/og` images per route and locale, JSON-LD (SEO-02), final CSP, sitemap, robots, `llms.txt`, Lighthouse budgets.

### Phase 9: domain and opa.so changes (~4 hours)

Redirects (308), nav, What I do and footer links with UTM parameters, `llms.txt`, Profile API, cookie and privacy policies (marked for legal review). All new copy proposed in the PR, not published before approval. DNS: [§5](#5-vercel-github-and-dns-changes-for-you-to-apply).

### Phase 10: public MCP server (~1 day)

`/mcp` route, tools and resources, rate limiting, contract tests, leak test, toggle test, MCP Inspector CLI in CI. Write **ADR-0011**.

**Total**: about 9 working days of build, plus review.

---

## 3. CI design after phase 2

| Required check (name kept)                  | Workflow            | On PR                                                                                                                                                | On `main`  |
| ------------------------------------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `AI Guardrails - Test Coverage`             | `ci.yml`            | `check-pr-tests.mjs` with workspace paths                                                                                                            | —          |
| `Build & Verify`                            | `ci.yml`            | `turbo run lint typecheck deadcode test build --filter=...[origin/main]`, then Playwright E2E, response snapshots, visual and a11y for affected apps | Everything |
| `Coverage Report`                           | `coverage.yml`      | Coverage per affected workspace, 90% floor each                                                                                                      | Everything |
| `Performance Audit`                         | `lighthouse-ci.yml` | Lighthouse for affected apps, each with its own `lighthouserc.js`                                                                                    | Both apps  |
| `A11y Audit`                                | `accessibility.yml` | `audit:a11y` for affected apps                                                                                                                       | Both apps  |
| `Analyze (JavaScript/TypeScript)`, `CodeQL` | `codeql.yml`        | Whole repo (unchanged)                                                                                                                               | Whole repo |

- A change to `packages/*` counts as affecting every app that depends on it (Turborepo's `...` filter).
- A change to the root config (`turbo.json`, `pnpm-lock.yaml`, `packages/config`) runs everything: these are declared as `globalDependencies` in `turbo.json`.
- The cross-site preference test (spec D-04) runs whenever `packages/preferences`, `packages/ui`, `packages/i18n` or either app changes. It sets light, dark and system, High Contrast and language on each site and checks the other site renders them. It starts both production builds behind `opa.test` and `consulting.opa.test`.

---

## 4. ADRs to add

Numbering continues from 0004. Each is written in full, as **Proposed**, in the PR named (D-13).

| ADR  | Title                                         | Decision                                                                                                                                                                                                                                                                                                                                             | PR  |
| ---- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- |
| 0005 | Monorepo with pnpm workspaces and Turborepo   | Two apps, six packages, dependency rules (§1.1); affected-only CI and CI-driven, `turbo-ignore`-gated deploys (D-07); required check names unchanged.                                                                                                                                                                                                | 2   |
| 0006 | Shared styling and preferences                | One token set and one shared CSS and component set (STYLE-01); one theme, contrast and language setting across both sites in `opaso-*` cookies on `.opa.so` (PREF-01) with a host-derived domain (D-04) and one-time migration (D-02); `next-themes` kept behind a cookie bridge, with replacement as the fallback (D-03); no consent banner (D-01). | 3   |
| 0007 | One token source and a ban on colour literals | `packages/tokens` is the only place for colour, font, size and spacing values; lint and test enforce it; OG and manifest colours exported from it.                                                                                                                                                                                                   | 3   |
| 0008 | Rate card is unlisted, not secret             | `noindex, nofollow` meta and header, out of sitemap and nav, not linked, not blocked in `robots.txt`. Anyone with the URL can read it; nothing on it is confidential.                                                                                                                                                                                | 7   |
| 0009 | Cal.com booking as a click-loaded popup       | A real link that becomes a popup on click; the embed loads on first click only; no inline embed (cost on every load, third-party cookies) and no bare link-out (loses context).                                                                                                                                                                      | 6   |
| 0010 | Consulting content as typed modules           | TS modules with zod schemas, one `pricing.ts`, instead of opa.so's JSON and Markdown, because prices need types, computed checks and a single switch.                                                                                                                                                                                                | 5   |
| 0011 | Public MCP server data rule                   | The server reads only what the public landing page shows; never the rate card; prices limited to public "from" prices; partner prices never.                                                                                                                                                                                                         | 10  |

---

## 5. Vercel, GitHub and DNS changes for you to apply

I don't change Vercel production settings, GitHub settings or DNS. Each step says when to apply it.

### Before PR 2 merges

| Where                                                     | Setting                                         | Value                                                               | When                                                                                                                                                 |
| --------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vercel → team → Account settings → Tokens                 | Create a token for Remote Cache                 | Scope: the team                                                     | Any time before PR 2's CI runs.                                                                                                                      |
| GitHub → Settings → Secrets → Actions                     | `TURBO_TOKEN` (secret), `TURBO_TEAM` (variable) | The token above; the team slug                                      | Same.                                                                                                                                                |
| Vercel → opa.so project → Settings → Build and Deployment | Root Directory                                  | `apps/opa-so` ("Include files outside the root directory" stays on) | **After** you approve PR 2 and **before** you merge it. Then re-run the PR's "Preview" job, open the preview, and merge only if it serves correctly. |

Why this order: PR 2's preview cannot build until the Root Directory changes, and `main` does not deploy again until the merge. The window between the setting change and the merge only affects previews of other open PRs, which should be none.
**Rollback**: set Root Directory back to empty, and use Vercel's Instant Rollback to the previous production deployment; then revert the merge.

### Phase 4: new Vercel project

| Setting                         | Value                                                                                                  |
| ------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Project name                    | `consulting-opa-so`                                                                                    |
| Git repository                  | `vicenteopaso/vicenteopaso-sdd` (connected, but Git deployments off via `apps/consulting/vercel.json`) |
| Framework preset                | Next.js                                                                                                |
| Root Directory                  | `apps/consulting`                                                                                      |
| Node.js version                 | 24.x                                                                                                   |
| Environment variables           | None                                                                                                   |
| Deployment Protection (preview) | Your choice; the same as opa.so's                                                                      |
| GitHub secret                   | `VERCEL_PROJECT_ID_CONSULTING` in the `preview` and `production` environments                          |

**When**: after you approve PR 4 and before you merge it, then re-run its "Preview" job.

### Phase 9: domain

1. Vercel → `consulting-opa-so` → Settings → Domains → add `consulting.opa.so`.
2. Cloudflare DNS for `opa.so` (your nameservers are Cloudflare): add the record Vercel shows. Expected: **CNAME `consulting` → the target Vercel displays** (e.g. `cname.vercel-dns.com`, or a project-specific `*.vercel-dns-0xx.com`). **Proxy status: DNS only** (grey cloud), like your apex record. No CAA record exists, so the certificate will issue.
3. Wait until Vercel shows the domain as valid with a certificate, and `https://consulting.opa.so/en` serves.

**When**: after phase 8 is merged and deployed, and **before** you merge PR 9. PR 9 adds the redirects and links, so the target must already be live.

---

## 6. Risks to opa.so in production

| ID   | Risk                                                                                                                                                | Likelihood | Impact | Mitigation                                                                                                                     |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ------ | ------------------------------------------------------------------------------------------------------------------------------ |
| R-01 | Root Directory change and merge out of step: production builds the wrong directory or fails.                                                        | Medium     | High   | Order in §5; the failed build leaves the current production deployment live; Instant Rollback.                                 |
| R-02 | Files read at runtime (CV PDF download, content API) are not traced into the function after the move.                                               | Medium     | High   | `outputFileTracingRoot` at the repo root; response snapshot test (spec §7.1) run against the PR 2 **preview** before merge.    |
| R-03 | Moving to shared CSS changes how opa.so looks.                                                                                                      | Medium     | Low    | Accepted when intended (D-08); before and after screenshots in the PR; existing visual suite flags anything unintended.        |
| R-04 | Migration loses a visitor's choice, or loops when storage or cookies are blocked.                                                                   | Low        | Low    | Write first, delete old only after the write reads back; every step wrapped and logged; unit tests for each case.              |
| R-05 | Parent-domain cookies are sent to every `*.opa.so` host (including `fs.opa.so`).                                                                    | Certain    | Low    | Values are `en`/`es`, `light`/`dark`, `more`/`default`: no personal data. Named in the cookie policy.                          |
| R-06 | A renamed or matrixed CI job stops satisfying the ruleset, blocking every merge.                                                                    | Low        | High   | Job names unchanged (§3); filtering happens inside the job.                                                                    |
| R-07 | Affected-only CI misses a dependency and lets a regression through.                                                                                 | Low        | Medium | Root config is a `globalDependency`; full run on every push to `main`; `turbo-ignore` falls back to building when unsure.      |
| R-08 | Moving tokens or colour literals shifts a colour.                                                                                                   | Low        | Medium | Values copied, not rewritten; `palette-contrast.test.ts` keeps running; screenshots in light and dark.                         |
| R-09 | CI time grows (two apps).                                                                                                                           | Certain    | Low    | Remote Cache, affected filtering, Playwright sharding inside the same job if a run exceeds 20 minutes.                         |
| R-10 | Font download from Google at build time flakes and fails a baseline.                                                                                | Low        | Low    | Already the case today; retries in the snapshot workflow.                                                                      |
| R-11 | DeepL workflow overwrites hand-written consulting ES copy.                                                                                          | Low        | Medium | `translate.mjs` scoped to `apps/opa-so`; a unit test asserts the scope.                                                        |
| R-12 | `/consulting` URLs that 404 today start redirecting: no harm, but search engines see a 308.                                                         | Certain    | None   | Intended.                                                                                                                      |
| R-13 | The `next-themes` bridge breaks after a `next-themes` upgrade (script order or storage key changes), so the shared theme stops applying or flashes. | Low        | Medium | Pin `next-themes`; E2E that sets the cookie on one host and asserts the class on the other before hydration; fallback in D-03. |

---

## 7. Rollback per phase

- **2**: §5 rollback.
- **3**: revert the PR. Visitors already migrated keep the `opaso-*` cookies; the reverted code reads `localStorage` and `preferred-locale` again. Theme still works (`localStorage.theme` is kept), but contrast and language fall back to the OS and `Accept-Language`, so those choices are lost once. Acceptable; noted in ADR-0006.
- **4–8, 10**: consulting only; revert, or remove the domain.
- **9**: revert the PR; redirects and links disappear on the next deploy.
