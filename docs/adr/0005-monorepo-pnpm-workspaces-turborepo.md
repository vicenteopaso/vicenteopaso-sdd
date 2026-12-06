# ADR-0005: Monorepo with pnpm Workspaces and Turborepo

**Status**: Proposed

**Date**: 2026-12-06

**Deciders**: Vicente Opaso (owner)

**Technical Context**: Repository structure, build tooling, CI/CD, deployment (CONSTITUTION-03), [spec](../specs/consulting-opa-so/spec.md) MONO-01 to MONO-07, decision D-07

---

## Context and Problem Statement

The repository holds one Next.js app, opa.so. A second site, consulting.opa.so, is coming ([plan](../specs/consulting-opa-so/plan.md)). Both sites must share one set of design tokens, CSS and components, and one theme, contrast and language setting (D-03). They also share the same governance: lint rules, guardrails, test bases, Lighthouse budgets and required CI checks.

Copying the shared code into a second repository would let the two sites drift. A single Next.js app serving both hosts would tie the sites' builds, deploys and failures together. We need two independently deployable apps that consume one copy of the shared code, without weakening CI or changing opa.so's behaviour.

## Decision Drivers

- One source for tokens, CSS, components and preferences; no copies.
- Each site builds, tests and deploys on its own; a consulting change must not redeploy opa.so, and the reverse.
- The required check names in the `main` ruleset stay as they are.
- CI cost grows with what a PR changes, not with the number of apps. Documentation-only PRs skip the build and test jobs.
- Deploys stay CI-driven (build in GitHub Actions, deploy the prebuilt output), as today.
- opa.so's history (`git log --follow`, blame) survives the move.

## Considered Options

- **Option 1**: Two repositories, with shared code published as npm packages.
- **Option 2**: One Next.js app that serves both hosts (host-based routing in `proxy.ts`, or Vercel multi-zones).
- **Option 3**: One repository with pnpm workspaces and Turborepo: `apps/*` and `packages/*`.
- **Option 4**: One repository with Nx.

## Decision Outcome

**Chosen option**: Option 3. pnpm is already the package manager, workspaces need no new tool, and Turborepo adds task caching, the dependency graph and affected-only runs with one `turbo.json`. Vercel supports it directly (Root Directory per project, Remote Cache).

### Layout

- `apps/opa-so`: today's app, moved with `git mv` in a commit of its own.
- `apps/consulting`: the new site (phase 4).
- `packages/*`: private `@opaso/*` packages. Phase 2 adds `@opaso/config`; `tokens`, `ui`, `i18n`, `preferences` and `identity` follow in phase 3. Packages ship source; apps compile them with `transpilePackages`, so there is no package build step.
- The root holds workspace scripts and repository tooling only (Husky, lint-staged, knip, Prettier, the secret scan, the version sync and the PR test check), and no app dependencies.

### Dependency rules

```
apps/*        → packages/*  (by package name only)
packages/*    → packages/*  (only those in the package's allow list)
packages/*    → apps/*      (forbidden)
app           ↔ other app   (forbidden)
```

The `opaso/workspace-boundaries` ESLint rule in `packages/config/eslint-boundaries.mjs` enforces them in every workspace, through the shared base config. A relative import that leaves its own workspace is always an error, so every cross-workspace dependency is declared in `package.json` and visible to Turborepo. The plan proposed `no-restricted-imports`; a custom rule is used instead because `no-restricted-imports` matches import strings, not the workspace a path resolves to, and does not check dynamic imports or re-exports.

### Shared tooling

`@opaso/config` holds the ESLint, TypeScript, Vitest, Playwright and Lighthouse bases. Each app's config is the base plus its own exceptions. Prettier keeps one config at the root, `.prettierrc`, which already applies to every workspace.

### CI

- Required check names are unchanged: `Build & Verify`, `AI Guardrails - Test Coverage`, `Coverage Report`, `Performance Audit`, `A11y Audit`, `Analyze (JavaScript/TypeScript)`, `CodeQL`.
- Each heavy job waits on a `Changes` job (`.github/actions/changes`, `packages/config/ci/changes.mjs`). A PR that only changes documentation skips them; a skipped job counts as passing. If `Changes` fails, the jobs run.
- On PRs, Turborepo tasks run with `--affected` (base `origin/main`): only changed workspaces and their dependents. On `main`, everything runs. Root files in `globalDependencies` (`.nvmrc`, `pnpm-workspace.yaml`, `.prettierrc`) mark every workspace affected.
- CodeQL runs on every PR, documentation-only ones included: the required `CodeQL` check is posted only when an analysis is uploaded. Its `push` trigger is limited to `main`, so a PR commit is analysed once.
- Turborepo Remote Cache on Vercel, through `TURBO_TOKEN` (secret) and `TURBO_TEAM` (variable). Without them, Turborepo uses its local cache.

### Deploys

- One Vercel project per app, each with its Root Directory set to the app (`apps/opa-so`), and Git deploys off (`vercel.json`). `vercel.yml` builds and deploys from GitHub Actions, as before.
- Each deploy job first runs `turbo ls --affected` and deploys only if its app is in the list (D-07). If the check fails, it deploys. The plan named `turbo-ignore`; `turbo ls` gives the same answer with the Turborepo version already installed, and `turbo-ignore` is aimed at Vercel's Ignored Build Step, which Git deploys being off makes unused.

### Consequences

- **Good**: Shared code has one home and one version; both sites change together or not at all.
- **Good**: CI time follows the PR's footprint. Documentation-only PRs run only the cheap jobs and CodeQL.
- **Good**: The boundary rule keeps the graph honest, so affected-only runs can be trusted.
- **Bad**: More moving parts: a `turbo.json`, per-workspace `package.json` files, and Vercel Root Directory settings that must match the layout.
- **Bad**: A Turborepo or pnpm bug now affects every app's build.
- **Neutral**: Local commands are unchanged at the root (`pnpm dev`, `pnpm build`, `pnpm test` …), but each app reads its own `.env.local` from its own folder.
- **Neutral**: The docs-only path list lives in `packages/config/ci/changes.mjs`; keep it short and conservative.

## Pros and Cons of the Options

### Option 1: Two repositories

- Good: Complete isolation.
- Bad: Shared packages need publishing, versioning and coordinated upgrades; drift is the default.
- Bad: Governance (lint, guardrails, budgets, required checks) is duplicated.

### Option 2: One app, two hosts

- Good: No new tooling.
- Bad: Both sites build, fail and deploy together; one site's regression blocks the other.
- Bad: Per-site headers, sitemaps, robots and budgets become host conditionals throughout the app.

### Option 3: pnpm workspaces and Turborepo (chosen)

- Good: Builds on the existing package manager; small configuration; first-class Vercel support.
- Bad: Turborepo is a new build dependency.

### Option 4: Nx

- Good: Rich generators, graph tooling and affected commands.
- Bad: Much larger surface (plugins, project files, executors) than two apps need; less direct Vercel integration.

## Validation

- `packages/config/test/workspace-boundaries.test.mjs`: every dependency rule, including re-exports and dynamic imports.
- `packages/config/test/changes.test.mjs`: the docs-only detector, including fail-closed cases.
- `apps/opa-so/test/unit/eslint-config.test.ts`: the resolved ESLint config per file kind, including the boundary rule.
- `apps/opa-so/test/e2e/response-snapshots.spec.ts` and the visual suite: written before the move, unchanged after it (spec INV-01 to INV-04).

## Links

- [Spec](../specs/consulting-opa-so/spec.md), [plan](../specs/consulting-opa-so/plan.md), [tasks](../specs/consulting-opa-so/tasks.md)
- Turborepo: [Using `--affected`](https://turborepo.com/docs/reference/run#--affected), [Remote Caching](https://turborepo.com/docs/core-concepts/remote-caching)
- Vercel: [Monorepos](https://vercel.com/docs/monorepos)
