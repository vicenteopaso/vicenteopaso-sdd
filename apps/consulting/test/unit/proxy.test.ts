import { readdirSync, statSync } from "node:fs";
import path from "node:path";

import { LOCALE_REQUEST_HEADER } from "@opaso/i18n";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { config, proxy } from "../../proxy";

function request(
  pathAndQuery: string,
  headers: Record<string, string> = {},
): NextRequest {
  return new NextRequest(new URL(pathAndQuery, "https://consulting.opa.so"), {
    headers,
  });
}

describe("proxy: unprefixed paths (ROUTE-01)", () => {
  it.each([
    ["/", "/en"],
    ["/rates", "/en/rates"],
    ["/rates?utm_source=mail&x=1", "/en/rates?utm_source=mail&x=1"],
  ])("redirects %s to %s with a 307, keeping the query", (from, to) => {
    const response = proxy(request(from));
    expect(response.status).toBe(307);
    const location = new URL(response.headers.get("location") ?? "");
    expect(`${location.pathname}${location.search}`).toBe(to);
  });

  it("follows Accept-Language when there is no stored language", () => {
    const response = proxy(
      request("/rates", { "accept-language": "es-ES,es;q=0.9,en;q=0.5" }),
    );
    expect(new URL(response.headers.get("location") ?? "").pathname).toBe(
      "/es/rates",
    );
  });

  it("prefers the shared opaso-locale cookie over Accept-Language", () => {
    const response = proxy(
      request("/", { cookie: "opaso-locale=es", "accept-language": "en" }),
    );
    expect(new URL(response.headers.get("location") ?? "").pathname).toBe(
      "/es",
    );
  });

  it("ignores opa.so's old preferred-locale cookie, which this site never set", () => {
    const response = proxy(
      request("/", { cookie: "preferred-locale=es", "accept-language": "en" }),
    );
    expect(new URL(response.headers.get("location") ?? "").pathname).toBe(
      "/en",
    );
  });

  it("falls back to English for an unknown stored value", () => {
    const response = proxy(request("/", { cookie: "opaso-locale=fr" }));
    expect(new URL(response.headers.get("location") ?? "").pathname).toBe(
      "/en",
    );
  });
});

describe("proxy: localized paths", () => {
  it.each([
    ["/es/nope", "es"],
    ["/en/anything", "en"],
  ])(
    "lets %s through and forwards its locale for the 404 page",
    (p, locale) => {
      const response = proxy(request(p));
      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
      expect(
        response.headers.get(`x-middleware-request-${LOCALE_REQUEST_HEADER}`),
      ).toBe(locale);
    },
  );
});

describe("proxy matcher", () => {
  // eslint-disable-next-line security/detect-non-literal-regexp -- static source from proxy config
  const matcher = new RegExp(`^${config.matcher[0]}$`);

  /** Every page route under app/[lang], as a locale-less path. */
  function pageRoutes(
    dir = path.join(__dirname, "../../app/[lang]"),
  ): string[] {
    return readdirSync(dir).flatMap((entry) => {
      const full = path.join(dir, entry);
      if (statSync(full).isDirectory()) return pageRoutes(full);
      if (entry !== "page.tsx") return [];
      const rel = path.relative(path.join(__dirname, "../../app/[lang]"), dir);
      return [rel ? `/${rel}` : ""];
    });
  }

  it("skips every known localized page, so static pages run no function", () => {
    const routes = pageRoutes();
    expect(routes.sort()).toEqual([
      "",
      "/accessibility",
      "/cookie-policy",
      "/due-diligence",
      "/privacy-policy",
      "/rates",
      "/technical-governance",
    ]);
    for (const locale of ["en", "es"]) {
      for (const route of routes) {
        expect(matcher.test(`/${locale}${route}`)).toBe(false);
      }
    }
  });

  it.each(["/", "/rates", "/due-diligence", "/en/nope", "/es/rates/x"])(
    "runs on %s",
    (p) => {
      expect(matcher.test(p)).toBe(true);
    },
  );

  it.each([
    "/_next/static/chunk.js",
    "/favicon.ico",
    "/robots.txt",
    "/en/opengraph-image",
    "/es/rates/opengraph-image",
    "/en/due-diligence/opengraph-image",
  ])("skips the static file %s", (p) => {
    expect(matcher.test(p)).toBe(false);
  });

  it("skips the MCP endpoint, which has no locale (MCP-01)", () => {
    expect(matcher.test("/mcp")).toBe(false);
    expect(matcher.test("/mcpx")).toBe(true);
  });
});
