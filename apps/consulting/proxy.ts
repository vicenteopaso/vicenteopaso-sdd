import { detectLocale, LOCALE_REQUEST_HEADER, routeLocale } from "@opaso/i18n";
import { LOCALE_COOKIE } from "@opaso/preferences";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

/**
 * Locale routing (ROUTE-01, @opaso/i18n).
 *
 * - An unprefixed path gets a 307 to its localized path, keeping the query
 *   string. The browser re-attaches the fragment itself (ROUTE-02).
 * - Locale order: the shared `opaso-locale` cookie, then Accept-Language,
 *   then English. This site never had opa.so's old `preferred-locale`
 *   cookie, so it does not read it.
 * - A path that already has a locale continues, with the locale forwarded
 *   for app/global-not-found.tsx, which gets no params.
 */
export function proxy(req: NextRequest) {
  const routing = routeLocale(req.nextUrl.pathname, () =>
    detectLocale({
      stored: [req.cookies.get(LOCALE_COOKIE)?.value],
      acceptLanguage: req.headers.get("accept-language"),
    }),
  );

  if (routing.kind === "localized") {
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set(LOCALE_REQUEST_HEADER, routing.locale);
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const url = req.nextUrl.clone();
  url.pathname = routing.pathname;
  return NextResponse.redirect(url, { status: 307 });
}

export const config = {
  matcher: [
    // Everything except Next internals, static assets and the known
    // localized pages (those are static; matching them would run the proxy
    // as a function on every view just to set the locale header). Unknown
    // paths under a locale still match, so the 404 is localized. The pages'
    // Open Graph images are static too, and /mcp is an API route with no
    // locale (MCP-01). Must be a
    // literal (Next reads it at build time); test/unit/proxy.test.ts fails if
    // a page is added without listing it here.
    "/((?!_next/static|_next/image|mcp$|(?:en|es)(?:/(?:rates|due-diligence|privacy-policy|cookie-policy|accessibility|technical-governance))?(?:/opengraph-image)?$|.*\\.(?:png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|css|js|mjs|map|webmanifest|xml|txt|json)$).*)",
  ],
};
