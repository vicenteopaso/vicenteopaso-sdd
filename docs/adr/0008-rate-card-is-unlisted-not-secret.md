# ADR-0008: Rate Card Is Unlisted, Not Secret

**Status**: Accepted

**Date**: 2026-12-07

**Deciders**: Vicente Opaso (owner)

**Technical Context**: `/en/rates` and `/es/rates` on consulting.opa.so; [spec](../specs/consulting-opa-so/spec.md) ROUTE-04, PAGE-02 to PAGE-04, CONT-04; [plan](../specs/consulting-opa-so/plan.md) phase 7

---

## Context and Problem Statement

The rate card lists every engagement with its price for each tier. It is sent to prospects after a first conversation, as a link. It should not be found by search, browsed to from the site, or read as the site's public price list. The landing page shows only "Free", "from" prices and "Rate card".

The prices are not confidential: anyone with the link may read them and pass it on. Hiding the page properly (a login, a token in the URL) would add a secret to manage and make the link harder to share, for no real protection.

## Decision Drivers

- Search engines do not index the page or follow its links.
- No public page, sitemap or menu leads to it.
- The link works for anyone who has it, with no login or token (no secrets in the repo; v1 has no environment variables).
- Crawlers can read the noindex signal.

## Considered Options

- **Option 1**: Unlisted. `noindex, nofollow` in a meta tag and an `X-Robots-Tag` header; out of the sitemap, the nav and every public page; not blocked in `robots.txt`.
- **Option 2**: `Disallow: /rates` in `robots.txt`.
- **Option 3**: A secret URL or an access token.
- **Option 4**: Password protection (Vercel Deployment Protection or an app login).

## Decision Outcome

**Chosen option**: Option 1.

### How it works

- `apps/consulting/lib/metadata.ts` gives the rates pages `robots: { index: false, follow: false }`, which renders `<meta name="robots" content="noindex, nofollow">`.
- `apps/consulting/next.config.mjs` adds `X-Robots-Tag: noindex, nofollow` to the rates responses, for crawlers that read headers only.
- No sitemap lists the rates pages, and `robots.txt` does not disallow them: a blocked page is never fetched, so its noindex is never read, and a blocked URL can still be indexed from links elsewhere.
- No public page links to them. The header shows the page's anchors on the landing page only, and the landing page's "Rate card" cells are plain text. Only the rates pages link to each other, through the language switch.
- The header says so on the page itself: "PRIVATE · NOT INDEXED · /RATES".

### Consequences

- **Good**: Sharing is one link. Nothing to rotate, nothing in the environment.
- **Good**: Well-behaved crawlers drop the page even if someone links to it publicly.
- **Bad**: The prices are readable by anyone who has or guesses `/rates`. This is accepted: they are quoted to prospects anyway.
- **Bad**: A crawler that ignores noindex can still index it. Nothing short of a login prevents that.
- **Neutral**: Lighthouse's SEO score for the rates pages is lower because they are noindex. Expected.

## Pros and Cons of the Options

### Option 1: Unlisted (chosen)

- Good: Simple to share and to test; follows search engines' documented signals.
- Bad: Not access control.

### Option 2: `robots.txt` disallow

- Good: One line.
- Bad: Crawlers never fetch the page, so they never see noindex, and Google may still index the bare URL from external links. It also advertises the path in a public file.

### Option 3: Secret URL or token

- Good: Harder to guess.
- Bad: A secret to keep and rotate, and links break when it changes. The prices are not worth it.

### Option 4: Password protection

- Good: Real access control.
- Bad: Every prospect needs a credential; friction at the moment of buying. Needs secrets and Vercel settings.

## Validation

- `apps/consulting/test/e2e/routing.spec.ts`: `/en/rates` and `/es/rates` send the header and the meta tag; the landing pages do not.
- `apps/consulting/test/e2e/rates.spec.ts`: no sitemap lists `/rates`, `robots.txt` does not block it, and neither landing page links to it.
- `tests/cross-site/test/unlisted.spec.ts`: a crawl of every page reachable from both sites' home pages finds no link to a `/rates` path.

## Links

- [Spec](../specs/consulting-opa-so/spec.md) ROUTE-04
- Google Search Central: [Block indexing with noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing), [robots.txt introduction](https://developers.google.com/search/docs/crawling-indexing/robots/intro)
