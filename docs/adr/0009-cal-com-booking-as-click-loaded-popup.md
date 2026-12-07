# ADR-0009: Cal.com Booking as a Click-Loaded Popup

**Status**: Proposed

**Date**: 2026-12-07

**Deciders**: Vicente Opaso (owner)

**Technical Context**: Booking buttons on consulting.opa.so; [spec](../specs/consulting-opa-so/spec.md) BOOK-01 to BOOK-06, A-05 to A-07; [plan](../specs/consulting-opa-so/plan.md) phase 6

---

## Context and Problem Statement

Every call to action on consulting.opa.so books a call on Cal.com: the Health Check on the landing page, a discovery call on the rate card. Cal.com offers three ways to do that:

- a plain link to the booking page,
- an inline embed that renders the calendar in the page,
- a popup opened by its embed script.

The landing page has a Lighthouse Performance target of 95 on mobile (spec §7.2) and a strict CSP. Visitors use the site's theme and, for some, High Contrast mode. A booking must work without JavaScript, and must not silently fail.

## Decision Drivers

- Nothing from Cal.com loads until a visitor asks to book: no script, frame or cookie on page load (performance, privacy).
- The booking keeps the visitor on the site and in the site's theme.
- The button is a real link: it works without JavaScript, on a middle or modified click, and when the embed fails (BOOK-02).
- High Contrast mode keeps the plain link, because the popup has its own colours.
- Bookings say where they came from (BOOK-04).
- The CSP allows only the Cal.com origins the embed needs (BOOK-05).

## Considered Options

- **Option 1**: A real link that becomes a popup on the first plain click, loading the embed script then.
- **Option 2**: An inline embed in the contact section.
- **Option 3**: A plain link to Cal.com, nothing else.
- **Option 4**: `@calcom/embed-react`.

## Decision Outcome

**Chosen option**: Option 1.

### How it works

- `BookingLink` (`apps/consulting/app/components/BookingLink.tsx`) renders `<a href target="_blank" rel="noopener noreferrer">` to the Cal.com page.
- On a plain left click, outside High Contrast mode, it prevents the navigation and calls `openCalPopup` (`apps/consulting/lib/cal.ts`):
  - The first time, it defines `window.Cal` as an instruction queue, the way Cal.com's snippet does, and adds `https://app.cal.com/embed/embed.js` to the page.
  - It queues `Cal("init", { origin: "https://cal.com" })`, a `linkFailed` listener and `Cal("modal", { calLink, config })`.
  - Later clicks reuse the loaded script.
- `config` carries:
  - `theme`: `dark` or `light`, read from the page.
  - `utm_source=consulting.opa.so`, `utm_medium=<page>` and `utm_content=<locale>`. The link's `href` carries the same parameters.
  - `metadata[source]`, `metadata[page]` and `metadata[locale]`.
- Fallback: if the script fails to load, or Cal.com reports `linkFailed`, the page opens the booking page itself. On a script error, the stub is removed so the next click retries.
- The email address sits beside every booking button (BOOK-06).

### CSP

`script-src` and `frame-src` add `https://app.cal.com` and nothing else. `connect-src` stays `'self'`.

### Consequences

- **Good**: The landing page loads no third-party script, frame or cookie. Cal.com's cost is paid only by visitors who book.
- **Good**: The link works without JavaScript, in a new tab, in High Contrast mode and when Cal.com is down.
- **Good**: Bookings carry their source as UTM parameters (visible to the host) and as metadata (stored on the booking and sent in webhooks).
- **Bad**: The first click waits for the embed script (about 100 KB) before the popup appears. `Cal("preload")` on hover could hide this; it is left out until it is needed.
- **Bad**: `lib/cal.ts` depends on the embed script's queue format (`window.Cal.q`) and its `modal` instruction. The `modal` instruction is not in Cal.com's docs. If Cal.com changes either, the popup fails and the link opens instead. The E2E stand-in in `test/support/cal.ts` follows the same format.
- **Neutral**: E2E tests use a stand-in for `embed.js`, so CI never depends on Cal.com. The real embed was checked by hand when this ADR was written.

## Pros and Cons of the Options

### Option 1: Click-loaded popup (chosen)

- Good: No cost before the click; keeps the visitor on the site; degrades to a link.
- Bad: Relies on an instruction the docs do not list.

### Option 2: Inline embed

- Good: The calendar is visible without a click.
- Bad: Loads Cal.com's script and frame on every page view, which costs Performance and sets third-party cookies for every visitor.

### Option 3: Plain link only

- Good: Simplest; no CSP change.
- Bad: Sends every visitor to another site in another theme, and loses the page's context.

### Option 4: `@calcom/embed-react`

- Good: A typed React API.
- Bad: A dependency that still loads the same `embed.js`. Loading it only on click needs the same work as Option 1.

## Validation

- `apps/consulting/test/unit/booking.test.tsx`:
  - The `href`, `target` and `rel`.
  - The UTM parameters, metadata and theme.
  - The queued instructions.
  - Modified clicks and High Contrast keep the link.
  - Both fallbacks run.
- `apps/consulting/test/e2e/landing.spec.ts`:
  - No request to Cal.com before the first click; the popup's iframe after it.
  - One script load for two clicks.
  - The theme follows the page.
  - High Contrast opens a new tab.
  - A failed booking page or script opens the link.
- `apps/consulting/test/unit/next-config.test.ts`: the CSP adds only `https://app.cal.com`.

## Links

- [Spec](../specs/consulting-opa-so/spec.md) BOOK-01 to BOOK-06, assumptions A-05 to A-07
- Cal.com docs: [embed events](https://cal.com/docs/core-features/embed/embed-events), [UTM tracking in embeds](https://cal.com/help/embedding/utm-tracking-embed), [prefill and metadata](https://cal.com/help/embedding/prefill-booking-form-embed), [theme](https://cal.com/help/embedding/customize-embed-css-variables)
- [ADR-0003](./0003-high-contrast-mode-conforming-alternate.md): High Contrast mode
