# Deployment Guide

This document describes how the two apps, opa.so and consulting.opa.so, are built in GitHub Actions and deployed to Vercel.

---

## Deployment Platform

Both apps are hosted on **Vercel**, while builds and deployment orchestration run from **GitHub Actions**.

- Pull requests against `main` create preview deployments.
- Pushes to `main` create production deployments.
- Each app is its own Vercel project, with its own **Root Directory** (ADR-0005): `apps/opa-so` and `apps/consulting`.
- Vercel Git deployments are disabled in each app's `vercel.json` (`apps/opa-so/vercel.json`, `apps/consulting/vercel.json`).
- GitHub Actions runs quality checks before each Vercel build.
- Deployments use `vercel deploy --prebuilt`, so the artifact built in GitHub is the artifact Vercel deploys.
- Each app deploys only when it, or a package it depends on, changed (`turbo ls --affected`). If that check fails, the deploy runs anyway. A change to `packages/ui` deploys both apps; a change inside `apps/consulting` deploys consulting.opa.so only.

---

## GitHub Actions Workflow

Deployment is handled by `.github/workflows/vercel.yml`. It has one preview and one production job per app:

| Job                                               | App               | Vercel project secret          |
| ------------------------------------------------- | ----------------- | ------------------------------ |
| `Preview`, `Production`                           | opa.so            | `VERCEL_PROJECT_ID`            |
| `Preview (consulting)`, `Production (consulting)` | consulting.opa.so | `VERCEL_PROJECT_ID_CONSULTING` |

The jobs for each app are independent: one app's failed deploy does not block the other's.

### Preview Deployments

Preview deployments run for pull requests targeting `main` when the PR branch is in this repository.

The workflow:

1. Skips the job if the PR only changes documentation (the `Changes` job)
2. Checks out the PR branch with full history
3. Enables Corepack and uses the Node version from `.nvmrc`
4. Installs dependencies with `pnpm install --frozen-lockfile`
5. Checks whether the app (`opa-so` or `consulting`) is affected against `origin/main`; if not, stops here. The consulting job also stops, with a warning, when `VERCEL_PROJECT_ID_CONSULTING` is not set
6. Installs the Vercel CLI
7. Pulls the Vercel preview environment with `vercel pull --environment=preview`
8. Runs lint, typecheck and unit tests for the app
9. Builds with `vercel build`, which reads the Root Directory from the pulled project settings
10. Deploys with `vercel deploy --prebuilt --no-wait`; the deployment URL is in the job summary

Forked PRs do not run preview deployments because Vercel secrets are not available to untrusted forks.

### Production Deployments

Production deployments run on pushes to `main`.

The workflow follows the same validation path as previews, comparing against the previous `main` commit (`github.event.before`) to decide whether the app is affected, then runs:

```bash
vercel build --prod
vercel deploy --prebuilt --prod --no-wait
```

`Production (consulting)` fails, instead of skipping, when `VERCEL_PROJECT_ID_CONSULTING` is missing from the `production` environment, so a missing secret never silently skips a release.

---

## Required GitHub Secrets

Configure these secrets in GitHub repository settings under **Settings** -> **Secrets and variables** -> **Actions**:

- `VERCEL_ORG_ID` — Vercel team or user ID
- `VERCEL_PROJECT_ID` — opa.so's Vercel project ID
- `VERCEL_PROJECT_ID_CONSULTING` — consulting.opa.so's Vercel project ID (**Project Settings** -> **General** -> **Project ID**)
- `VERCEL_TOKEN` — Vercel token with access to both projects
- `TURBO_TOKEN` — Vercel token for the Turborepo Remote Cache (optional: without it, CI uses Turborepo's local cache)

And this repository **variable** (Variables tab):

- `TURBO_TEAM` — Vercel team slug for the Remote Cache (`vicenteopaso`)

The workflow uses GitHub environments named `preview` and `production`. If either environment has protection rules, deployment waits for those rules to pass.

---

## Vercel Configuration

### Project settings

| Project           | Domain              | Root Directory    | Framework | Git deployments |
| ----------------- | ------------------- | ----------------- | --------- | --------------- |
| opa.so            | `opa.so`            | `apps/opa-so`     | Next.js   | Off             |
| consulting-opa-so | `consulting.opa.so` | `apps/consulting` | Next.js   | Off             |

opa.so redirects its old consulting paths (`/consulting`, `/{lang}/consulting` and their subpaths) permanently to consulting.opa.so (`apps/opa-so/lib/consulting-redirects.mjs`). The redirects live in opa.so's code, not in Vercel settings.

Vercel detects the pnpm workspace from the repository root and installs every workspace's dependencies, so packages under `packages/` are available to the build.

### `vercel.json`

Each app's `vercel.json` disables Vercel's automatic Git integration:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "git": {
    "deploymentEnabled": false
  }
}
```

This keeps Vercel from creating a second build for the same commit. GitHub Actions is the only automatic deployment path.

---

## Environment Variables

Application environment variables should remain configured in Vercel project settings. The GitHub workflow pulls them before each build with `vercel pull`.

**consulting.opa.so needs none** (its spec, SEC-02): no secrets, keys or tokens. `apps/consulting/.env.example` says so. The rest of this section is opa.so's.

### Required (opa.so)

- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` — Cloudflare Turnstile public key for the contact form
- `TURNSTILE_SECRET_KEY` — Cloudflare Turnstile secret key for server-side verification

### Optional Monitoring & Analytics

- `SENTRY_DSN`
- `SENTRY_AUTH_TOKEN`
- `SENTRY_ORG`
- `SENTRY_PROJECT`
- `NEXT_PUBLIC_SENTRY_DSN`

See [SENTRY_SETUP.md](./SENTRY_SETUP.md) for detailed Sentry configuration.

---

## Build Configuration

GitHub Actions installs dependencies, pulls the Vercel environment, and lets Vercel CLI perform the framework-aware build.

### Local Build

```bash
pnpm build                     # every app and package (Turborepo)
pnpm --filter opa-so build     # opa.so only
pnpm --filter consulting build # consulting.opa.so only
```

### Deployment Build

```bash
vercel build
vercel build --prod
```

The build output is generated in `.vercel/output` for prebuilt deployment.

Local environment variables live next to each app: `apps/opa-so/.env.local` (see `apps/opa-so/.env.example`). consulting.opa.so has none.

---

## Manual Redeployment

### Option 1: GitHub Actions

Use **Actions** -> **Build and deploy to Vercel** and rerun the latest workflow run for the branch or commit you want to deploy.

### Option 2: Empty Commit

Force a production deployment from `main`:

```bash
git commit --allow-empty -m "chore: trigger deployment"
git push origin main
```

### Option 3: Local Vercel CLI

Use this only when you intentionally want to deploy outside the GitHub workflow:

Run it from the repository root, linked to the project you want to deploy (`vercel link`), so the build sees the whole workspace:

```bash
npm install -g vercel
vercel pull --yes --environment=production
vercel build --prod
vercel deploy --prebuilt --prod
```

---

## Rollback

To roll back to a previous deployment:

1. Go to the Vercel Dashboard
2. Select the project
3. Open the **Deployments** tab
4. Find the deployment to restore
5. Use **Promote to Production**

---

## Troubleshooting

### Vercel Builds a Commit Automatically

Check the app's `vercel.json` and the Vercel project Git settings. `git.deploymentEnabled` should be `false`, and there should not be a Vercel-side Git deployment path enabled for this repository.

### GitHub Deployment Cannot Pull Vercel Settings

Verify `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (or `VERCEL_PROJECT_ID_CONSULTING`), and `VERCEL_TOKEN` are available to the selected GitHub environment. Environment protection rules can also block secret access until approval.

### Preview Deployment Is Missing

Preview deployments only run for pull requests from branches in this repository. Forked PRs intentionally skip the deployment job because GitHub does not expose deployment secrets to untrusted forks.

### Build Fails in `vercel build` with "No Next.js version detected"

The Vercel project's Root Directory is not the app's folder (`apps/opa-so` or `apps/consulting`). Set it under **Project Settings** -> **Build and Deployment** -> **Root Directory**.

### Deployment Was Skipped

The `Check whether … is affected` step found no change to that app or the packages it depends on. The step summary says so. To deploy anyway, rerun with an empty commit or use the local CLI option above.

### Deploy Fails with "Too many requests" (`api-upload-free`)

On the Hobby plan, Vercel accepts 5,000 file uploads per 24 hours per account. Every prebuilt deploy uploads its new build files, and each PR push can deploy both apps, so a busy day can hit the limit. The CLI reports "try again in 24 hours".

- Don't retry until the window has passed: failed attempts may move the reset later.
- Then rerun only the latest production run for `main`; it deploys every merged change.
- A plan with a higher limit (Pro: 40,000 a day) removes the problem. See [Vercel limits](https://vercel.com/docs/limits).

### Build Fails in `vercel build`

Use the GitHub Actions logs first. They contain the lint, typecheck, test, Vercel environment pull, and build output for the same artifact that would be deployed.

---

## Related Documentation

- [ENGINEERING_STANDARDS.md](./ENGINEERING_STANDARDS.md) — Quality standards and CI/CD principles
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Technical architecture and design decisions
- [SENTRY_SETUP.md](./SENTRY_SETUP.md) — Error tracking and monitoring setup
- [README.md](../README.md) — Getting started and project overview
