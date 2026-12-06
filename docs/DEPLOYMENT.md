# Deployment Guide

This document describes how the application is built in GitHub Actions and deployed to Vercel.

---

## Deployment Platform

The application is hosted on **Vercel**, while builds and deployment orchestration run from **GitHub Actions**.

- Pull requests against `main` create preview deployments.
- Pushes to `main` create production deployments.
- Each app is its own Vercel project; today that is opa.so, with **Root Directory** `apps/opa-so` (ADR-0005).
- Vercel Git deployments are disabled in each app's `vercel.json` (`apps/opa-so/vercel.json`).
- GitHub Actions runs quality checks before each Vercel build.
- Deployments use `vercel deploy --prebuilt`, so the artifact built in GitHub is the artifact Vercel deploys.
- A deploy runs only when the app, or a package it depends on, changed (`turbo ls --affected`). If that check fails, the deploy runs anyway.

---

## GitHub Actions Workflow

Deployment is handled by `.github/workflows/vercel.yml`.

### Preview Deployments

Preview deployments run for pull requests targeting `main` when the PR branch is in this repository.

The workflow:

1. Skips the job if the PR only changes documentation (the `Changes` job)
2. Checks out the PR branch with full history
3. Enables Corepack and uses the Node version from `.nvmrc`
4. Installs dependencies with `pnpm install --frozen-lockfile`
5. Checks whether `opa-so` is affected against `origin/main`; if not, stops here
6. Installs the Vercel CLI
7. Pulls the Vercel preview environment with `vercel pull --environment=preview`
8. Runs `pnpm lint`, `pnpm typecheck`, and `pnpm test`
9. Builds with `vercel build`, which reads the Root Directory from the pulled project settings
10. Deploys with `vercel deploy --prebuilt`

Forked PRs do not run preview deployments because Vercel secrets are not available to untrusted forks.

### Production Deployments

Production deployments run on pushes to `main`.

The workflow follows the same validation path as previews, comparing against the previous `main` commit (`github.event.before`) to decide whether `opa-so` is affected, then runs:

```bash
vercel build --prod
vercel deploy --prebuilt --prod
```

---

## Required GitHub Secrets

Configure these secrets in GitHub repository settings under **Settings** -> **Secrets and variables** -> **Actions**:

- `VERCEL_ORG_ID` — Vercel team or user ID
- `VERCEL_PROJECT_ID` — Vercel project ID
- `VERCEL_TOKEN` — Vercel token with access to the project
- `TURBO_TOKEN` — Vercel token for the Turborepo Remote Cache (optional: without it, CI uses Turborepo's local cache)

And this repository **variable** (Variables tab):

- `TURBO_TEAM` — Vercel team slug for the Remote Cache (`vicenteopaso`)

The workflow uses GitHub environments named `preview` and `production`. If either environment has protection rules, deployment waits for those rules to pass.

---

## Vercel Configuration

### Project settings

| Project | Root Directory | Framework | Git deployments |
| ------- | -------------- | --------- | --------------- |
| opa.so  | `apps/opa-so`  | Next.js   | Off             |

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

### Required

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
```

### Deployment Build

```bash
vercel build
vercel build --prod
```

The build output is generated in `.vercel/output` for prebuilt deployment.

Local environment variables live next to each app: `apps/opa-so/.env.local` (see `apps/opa-so/.env.example`).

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

Verify `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, and `VERCEL_TOKEN` are available to the selected GitHub environment. Environment protection rules can also block secret access until approval.

### Preview Deployment Is Missing

Preview deployments only run for pull requests from branches in this repository. Forked PRs intentionally skip the deployment job because GitHub does not expose deployment secrets to untrusted forks.

### Build Fails in `vercel build` with "No Next.js version detected"

The Vercel project's Root Directory is not `apps/opa-so`. Set it under **Project Settings** -> **Build and Deployment** -> **Root Directory**.

### Deployment Was Skipped

The `Check whether opa-so is affected` step found no change to `opa-so` or the packages it depends on. The step summary says so. To deploy anyway, rerun with an empty commit or use the local CLI option above.

### Build Fails in `vercel build`

Use the GitHub Actions logs first. They contain the lint, typecheck, test, Vercel environment pull, and build output for the same artifact that would be deployed.

---

## Related Documentation

- [ENGINEERING_STANDARDS.md](./ENGINEERING_STANDARDS.md) — Quality standards and CI/CD principles
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Technical architecture and design decisions
- [SENTRY_SETUP.md](./SENTRY_SETUP.md) — Error tracking and monitoring setup
- [README.md](../README.md) — Getting started and project overview
