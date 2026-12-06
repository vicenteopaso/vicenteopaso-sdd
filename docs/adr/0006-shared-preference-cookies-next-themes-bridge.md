# ADR-0006: Shared Preference Cookies with a next-themes Bridge

**Status**: Proposed

**Date**: 2026-12-06

**Deciders**: Vicente Opaso (owner)

**Technical Context**: Theme, High Contrast and language preferences across opa.so and consulting.opa.so; [spec](../specs/consulting-opa-so/spec.md) PREF-01 to PREF-04, STYLE-02, decisions D-02, D-03 and D-04

---

## Context and Problem Statement

opa.so stored its preferences per site: `next-themes` kept the theme in `localStorage.theme`, the contrast script kept High Contrast in `localStorage.contrast`, and the language lived in `localStorage["preferred-locale"]` and a host-only `preferred-locale` cookie. consulting.opa.so is a second origin, so none of these are visible to it.

The owner decided that a theme, contrast or language chosen on either site applies on the other (D-03). The only storage both sites can read is a cookie with `Domain=.opa.so`. `next-themes` reads and writes only `localStorage`, and paints the theme from its own inline script before React hydrates. The change must keep today's behaviour (system default, the binary toggle rule, OS contrast until a choice, no flash before paint) and must not lose a returning visitor's choice.

## Decision Drivers

- One choice, both sites, on the next page load (PREF-01, D-03).
- No flash of the wrong theme or contrast before first paint (PREF-03).
- Keep `next-themes`' tested behaviour: class on `<html>`, system default, OS changes, tab sync.
- Returning visitors keep their choice (PREF-02).
- No environment variables (D-04); preview deployments must never share a cookie by accident.
- Blocked cookies or storage must never break the page.

## Considered Options

- **Option 1**: Keep `next-themes`; make shared cookies the source of truth, with an inline bridge script that copies the cookie into `localStorage.theme` before `next-themes` runs.
- **Option 2**: Replace `next-themes` with a cookie-backed theme module.
- **Option 3**: Keep per-site storage and sync it through a cross-origin iframe or `postMessage`.

## Decision Outcome

**Chosen option**: Option 1. It changes only where the choice is stored and keeps `next-themes`' contract. Option 2 stays the fallback if a `next-themes` upgrade changes its script order (spec A-12).

### Cookies

`packages/preferences` owns three cookies, with new names so they never collide with the old host-only `preferred-locale` (D-02):

| Cookie           | Values                    |
| ---------------- | ------------------------- |
| `opaso-theme`    | `light`, `dark`, `system` |
| `opaso-contrast` | `more`, `default`         |
| `opaso-locale`   | `en`, `es`                |

Every cookie is written with `Path=/; Max-Age=31536000; SameSite=Lax`. The domain comes from the hostname at runtime (`cookieDomainFor`, D-04): `Domain=.opa.so` on `opa.so` and `*.opa.so`, `Domain=.opa.test` on the CI test hosts, and host-only elsewhere (`localhost`, `*.vercel.app`). `Secure` is always set on `opa.so`, and elsewhere only over HTTPS.

### Order on every page load

`preferencesInitScript` is the first script in `<head>`, before `next-themes`' own script. It runs three steps, each in its own `try` so a blocked API skips only that step:

1. **Migration (once per visitor).** When a shared cookie is absent, it copies the legacy value into it: `localStorage.theme`, `localStorage.contrast`, then the host-only `preferred-locale` cookie or `localStorage["preferred-locale"]` (the cookie wins). A shared cookie that already exists always wins over a legacy value. The old copies are deleted only after the new cookie reads back, so a browser that blocks cookies keeps its old values. `localStorage.theme` is not deleted: it is the per-site copy `next-themes` reads.
2. **Theme bridge.** `opaso-theme` is copied to `localStorage.theme`, or `localStorage.theme` is removed for `system`. With no cookie, storage is left alone.
3. **Contrast before paint.** `data-contrast="more"` is set on `<html>` from `opaso-contrast`, or from the OS `prefers-contrast: more` when there is no choice.

`next-themes` then reads `localStorage.theme` and sets the theme class, so the first paint is already right.

### Writes

The toggles in `packages/ui` write through `writePreference`, which writes the cookie and reads it back. `ThemeToggle` calls `setTheme` and writes `opaso-theme` in the same click; `ContrastToggle` and `LocaleProvider` write `opaso-contrast` and `opaso-locale`. When a write does not read back, the setting still applies to the open page and the app logs a warning (`onSaveFailure`).

### Language routing

`proxy.ts` reads `opaso-locale`, then the legacy `preferred-locale` cookie, then `Accept-Language`, then falls back to `en` (`detectLocale` and `routeLocale` in `packages/i18n`). Redirects stay 307 and keep the query string.

### Consequences

- **Good**: A choice on either site applies on the other on its next load, with no new service, iframe or environment variable.
- **Good**: `next-themes` behaviour, the toggle rule and OS-following are unchanged.
- **Good**: Returning visitors keep their theme, contrast and language.
- **Bad**: The bridge depends on `next-themes` running its script after ours and reading `localStorage.theme`. A `next-themes` upgrade must be checked against `layout.test.tsx` (script order) and the no-flash E2E test.
- **Bad**: Three cookies are sent on every request to `*.opa.so`, about 80 bytes.
- **Neutral**: A tab already open on the other site picks up a change on its next reload or navigation, not live.
- **Neutral**: The cookie policy lists the three new cookies and drops `preferred-locale`.

## Pros and Cons of the Options

### Option 1: Cookie bridge into next-themes (chosen)

- Good: Small change; keeps a tested library and its behaviour.
- Bad: Relies on script order inside `<head>`.

### Option 2: Own cookie-backed theme module

- Good: No dependency on another library's script order.
- Bad: Re-implements system default, OS changes and tab sync, and their tests.

### Option 3: Cross-origin sync

- Good: No cookies.
- Bad: Needs an iframe or a shared endpoint, cannot apply before first paint, and fails under third-party storage partitioning.

## Validation

- `packages/preferences/test/script.test.ts`: the init script in real jsdom with a cookie jar: cookie attributes per host, every migration path, the shared cookie winning, blocked cookies and blocked storage, contrast before paint.
- `packages/preferences/test/cookies-and-store.test.ts` and `theme.test.ts`: serialisation, domain derivation, read-back on write, the toggle rule.
- `apps/opa-so/test/unit/layout.test.tsx`: the init script is the first script in `<head>`, before `next-themes`' script.
- `apps/opa-so/test/unit/middleware.test.ts`: `opaso-locale` precedence over the legacy cookie and `Accept-Language`.
- `apps/opa-so/test/e2e/theme.spec.ts`: the toggle writes `opaso-theme`; a stored dark theme and High Contrast are on `<html>` at `DOMContentLoaded` with the app's JavaScript blocked (no flash).

## Links

- [Spec](../specs/consulting-opa-so/spec.md) D-02, D-03, D-04; [plan](../specs/consulting-opa-so/plan.md)
- [ADR-0003](./0003-high-contrast-mode-conforming-alternate.md): High Contrast as the conforming alternate
- [ADR-0005](./0005-monorepo-pnpm-workspaces-turborepo.md): the shared packages
- [next-themes](https://github.com/pacocoursey/next-themes)
