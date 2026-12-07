# Configuration

All environment variables and configuration for this repository's two apps.

## Environment Variables

Each app reads its variables from its own folder. Each app's `.env.example` is the source of truth for what it reads.

| App               | Example file                   | Local file                  |
| ----------------- | ------------------------------ | --------------------------- |
| opa.so            | `apps/opa-so/.env.example`     | `apps/opa-so/.env.local`    |
| consulting.opa.so | `apps/consulting/.env.example` | none: it reads no variables |

**consulting.opa.so needs no environment variables** (its spec, SEC-02). It has no secrets, keys, tokens, Sentry or third-party scripts. If one is ever added, list it in `apps/consulting/.env.example` and here.

Every variable below belongs to **opa.so**. For local development:

```bash
cp apps/opa-so/.env.example apps/opa-so/.env.local
```

### Contact Form

| Variable                         | Location | Required | Description                   |
| -------------------------------- | -------- | -------- | ----------------------------- |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Client   | Yes      | Cloudflare Turnstile site key |
| `TURNSTILE_SECRET_KEY`           | Server   | Yes      | Turnstile verification secret |
| `NEXT_PUBLIC_FORMSPREE_KEY`      | Both     | Yes      | Formspree form ID             |

### Found Luggage Notifications

| Variable             | Location | Required | Description                                                  |
| -------------------- | -------- | -------- | ------------------------------------------------------------ |
| `TELEGRAM_BOT_TOKEN` | Server   | No       | Bot token for `/api/found-luggage-notify` (from @BotFather)  |
| `TELEGRAM_CHAT_ID`   | Server   | No       | Chat that receives the alert; without both, no alert is sent |

### CV PDF

| Variable         | Location | Required | Description                                                       |
| ---------------- | -------- | -------- | ----------------------------------------------------------------- |
| `CV_PDF_FILE_EN` | Server   | No       | File name of the English CV PDF in `public/`; a default otherwise |
| `CV_PDF_FILE_ES` | Server   | No       | File name of the Spanish CV PDF in `public/`; a default otherwise |

Both are read by `app/config/cv.server.ts`. An invalid value (a path rather than a bare file name) falls back to the default.

### Error Tracking (Sentry)

| Variable                    | Location | Required | Description                                        |
| --------------------------- | -------- | -------- | -------------------------------------------------- |
| `SENTRY_DSN`                | Server   | Yes      | Sentry DSN for server SDK                          |
| `NEXT_PUBLIC_SENTRY_DSN`    | Client   | Yes      | Sentry DSN for browser SDK                         |
| `SENTRY_ENVIRONMENT`        | Both     | No       | Environment label (development/preview/production) |
| `SENTRY_AUTH_TOKEN`         | Build    | Yes      | Token for source map uploads                       |
| `SENTRY_ORG`                | Build    | Yes      | Sentry organization slug                           |
| `SENTRY_PROJECT`            | Build    | Yes      | Sentry project slug                                |
| `SENTRY_TRACES_SAMPLE_RATE` | Server   | No       | Server trace rate (0–1; unset or 0 = tracing off)  |

### Cache Busting

| Variable                        | Location | Required | Description                  |
| ------------------------------- | -------- | -------- | ---------------------------- |
| `NEXT_PUBLIC_PDF_CACHE_DATE`    | Client   | No       | Cache version for PDF assets |
| `NEXT_PUBLIC_OG_CACHE_DATE`     | Client   | No       | Cache version for OG images  |
| `NEXT_PUBLIC_ICONS_CACHE_DATE`  | Client   | No       | Cache version for icons      |
| `NEXT_PUBLIC_IMAGES_CACHE_DATE` | Client   | No       | Cache version for images     |

### Translation

| Variable        | Location | Required | Description                        |
| --------------- | -------- | -------- | ---------------------------------- |
| `DEEPL_API_KEY` | Server   | No       | DeepL API key for `pnpm translate` |

## Configuration Files

Workspace root:

| File                  | Purpose                                                                 |
| --------------------- | ----------------------------------------------------------------------- |
| `.nvmrc`              | Node.js version (24)                                                    |
| `package.json`        | Root scripts (each runs the Turborepo task in every workspace), engines |
| `pnpm-workspace.yaml` | Workspaces, pnpm settings, `engineStrict`, allowed install scripts      |
| `turbo.json`          | Turborepo tasks, their dependencies and cache outputs                   |
| `knip.jsonc`          | Dead-code check (`pnpm deadcode`) per workspace                         |
| `eslint.config.mjs`   | Lint for root files                                                     |
| `.prettierrc`         | Formatting, every workspace                                             |

Each app (`apps/opa-so/`, `apps/consulting/`), on top of the shared bases in `@opaso/config` (`packages/config/`):

| File                   | Purpose                                                           |
| ---------------------- | ----------------------------------------------------------------- |
| `package.json`         | The app's dependencies and scripts                                |
| `tsconfig.json`        | Extends `@opaso/config/tsconfig/nextjs.json`; `@/*` path alias    |
| `next.config.mjs`      | Next.js configuration, security headers (opa.so: Sentry wrapping) |
| `proxy.ts`             | Locale redirects and preference cookies                           |
| `postcss.config.*`     | Tailwind CSS v4 (no `tailwind.config.js`)                         |
| `eslint.config.mjs`    | ESLint, on the shared base                                        |
| `vitest.config.ts`     | Unit tests and the app's coverage thresholds                      |
| `playwright.config.ts` | E2E, visual and a11y tests (opa.so port 3100, consulting 3200)    |
| `lighthouserc.js`      | Lighthouse CI budgets                                             |
| `vercel.json`          | Turns off Vercel Git deployments                                  |
| `sentry.*.config.ts`   | Sentry SDK configuration (opa.so only)                            |

## Governance Files

| File                   | Purpose                          |
| ---------------------- | -------------------------------- |
| `sdd.yaml`             | System Design & Development spec |
| `cursor.json`          | AI IDE configuration             |
| `docs/CONSTITUTION.md` | Governance invariants            |

## Security Notes

- Never commit `.env.local` or actual secrets
- Use Vercel environment variables for production
- Rotate secrets if accidentally exposed
- `NEXT_PUBLIC_*` variables are exposed to the browser

## Vercel Configuration

Each app is its own Vercel project (see [DEPLOYMENT.md](./DEPLOYMENT.md)). Production environment variables are set in:

- Vercel Dashboard → Project → Settings → Environment Variables

The consulting project has none. Required for opa.so's production:

- All contact form variables
- All Sentry variables (for error tracking)
- Cache busting variables (optional, for versioning)
