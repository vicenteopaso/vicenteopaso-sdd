# ADR-0011: Public MCP Server Serves Landing-Page Data Only

**Status**: Accepted

**Date**: 2026-12-07

**Deciders**: Vicente Opaso (owner)

**Technical Context**: `apps/consulting/app/mcp/route.ts`, `apps/consulting/lib/mcp/`; [spec](../specs/consulting-opa-so/spec.md) MCP-01 to MCP-05; [plan](../specs/consulting-opa-so/plan.md) phase 10

---

## Context and Problem Statement

consulting.opa.so exposes a public MCP server at `https://consulting.opa.so/mcp`, so AI agents can answer questions about the practices, engagements and booking without scraping the page.

The site has two kinds of content:

- The landing page: public, indexed, linked from opa.so.
- The rate card (`/rates`): unlisted, not secret ([ADR-0008](./0008-rate-card-is-unlisted-not-secret.md)). It is shared on request, with full prices and the partner rate.

An MCP server with no auth hands its data to every agent that asks, and agents repeat it. If the server returned rate card prices, the rate card would stop being unlisted in practice. The question is which data the server may return, and how to keep that rule from eroding as tools are added.

## Decision Drivers

- The rate card stays unlisted: no agent can recite its prices (MCP-03).
- One source per price ([ADR-0010](./0010-consulting-content-as-typed-modules.md)): the server reads the same views as the landing page, never its own copy.
- The partner rate can be switched off in one place, and the server follows.
- No auth, no writes, no personal data, no logging of tool arguments (MCP-04).
- The rule is enforced by tests, not by review alone.

## Considered Options

- **Option 1**: Serve the landing-page views only. Prices the landing page hides become "On request (rate card)".
- **Option 2**: Serve the full rate card, since it is not secret.
- **Option 3**: Serve the rate card behind an access token.

## Decision Outcome

**Chosen option**: Option 1. The server returns what the landing page already shows, and nothing more.

### The data rule

- `lib/mcp/data.ts` reads `content(locale).home`, `landingEngagements`, `partnerRateView`, `booking` and `@opaso/identity` only. It never imports `content/*/rates.ts` or `rateCardGroups`.
- Prices: an engagement with `publicPrice: true` returns the Spain "from" price the landing page shows; a free one returns the landing page's "Free" label; every other engagement returns "On request (rate card)" (Spanish: "Bajo petición (tarifas)").
- The partner rate: when `partnerRate.enabled` is true, `get_engagement` for its engagement returns the tag, the contact note and the conditions. It never returns the discounted prices. When false, all of it is `null` and the Markdown resource drops the section.
- The server never names `/rates`.

### The endpoint

- Streamable HTTP, stateless (`sessionIdGenerator: undefined`), JSON responses. A new server per request, so no state leaks between clients.
- `POST` and `OPTIONS` only. `GET` and `DELETE` return 405: there is no event stream and no session.
- 60 requests a minute per client IP, in memory and per function instance (best effort, like opa.so's contact form). The 429 carries `Retry-After`.
- CORS: any origin, `POST` and the MCP headers, no credentials. CSP `default-src 'none'; frame-ancestors 'none'`, since the response is JSON. `Cache-Control: no-store`.
- On failure, the log line holds the error message only, never the request body, so tool arguments never reach the logs. The client gets a generic "Internal server error".
- The locale proxy skips `/mcp`, so agents never get a redirect.

### Consequences

- **Good**: The rate card stays unlisted, and the server needs no auth or secret.
- **Good**: A new tool built on the landing views inherits the rule. A tool that reaches for the rate card fails the static test below.
- **Good**: Changing a price, the partner switch or a booking link in `content/` changes the server too.
- **Bad**: Agents cannot quote most prices; they point the reader to the rate card or the booking link.
- **Bad**: The rate limit is per instance, so a client spread across instances gets more than 60 a minute. Acceptable for read-only, cacheable data; Vercel's firewall is the next step if abuse appears.
- **Neutral**: "Bajo petición (tarifas)" is new Spanish copy, outside the design references, approved by the owner with the Spanish review (2026-12-07).

## Pros and Cons of the Options

### Option 1: Landing-page data only (chosen)

- Good: Same exposure as the indexed page; no auth.
- Bad: Agents cannot quote unlisted prices.

### Option 2: Full rate card

- Good: Agents can answer every price question.
- Bad: Makes the unlisted rate card public in practice, against ADR-0008.

### Option 3: Rate card behind a token

- Good: Full data for trusted agents.
- Bad: Needs a secret, issuance and revocation, for a v1 that has no environment variables. Sharing the rate card link already serves trusted readers.

## Validation

- `apps/consulting/test/unit/mcp.test.ts`:
  - A contract test per tool and resource, in both locales, through an in-memory client.
  - The leak test: across every tool and resource in both locales, no rate card sentence and no rate card price the landing page does not show appears, and nothing names `/rates`.
  - A static test: no file in `lib/mcp/` names `rateCard`, `.rates` or a `content/*/rates` module.
  - The partner toggle test: terms appear only when enabled, never the discounted prices.
- `apps/consulting/test/unit/mcp-route.test.ts`: stateless calls, the 429 after 60 requests, CORS preflight, 405s, and a failure log without tool arguments.
- `apps/consulting/test/e2e/mcp.spec.ts`: the built app answers with no redirect and the JSON-only CSP, and the MCP Inspector CLI lists and calls the tools.

## Links

- [Spec](../specs/consulting-opa-so/spec.md) MCP-01 to MCP-05; [plan](../specs/consulting-opa-so/plan.md)
- [ADR-0008](./0008-rate-card-is-unlisted-not-secret.md): the rate card is unlisted, not secret
- [ADR-0010](./0010-consulting-content-as-typed-modules.md): one source per price
- [Model Context Protocol: Streamable HTTP transport](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports)
