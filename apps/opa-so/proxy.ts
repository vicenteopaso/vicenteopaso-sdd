import { detectLocale, LOCALE_REQUEST_HEADER, routeLocale } from "@opaso/i18n";
import { LEGACY, LOCALE_COOKIE } from "@opaso/preferences";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

// Block common attack vectors and bot probes
const SUSPICIOUS_PATTERNS = [
  "/wp-login.php",
  "/wp-admin",
  "/wp-content",
  "/wp-includes",
  "/wp-json",
  "/wordpress",
  "/xmlrpc.php",
  "/.env",
  "/.git",
  "/.aws",
  "/.ssh",
  "/.vscode",
  "/.well-known/security.txt",
  "/admin",
  "/administrator",
  "/phpmyadmin",
  "/user/login",
  "/sites/default",
  "/config.php",
  "/typo3",
  "/cgi-bin",
  "/owa",
  "/ecp",
  "/manager",
  "/solr",
  "/jenkins",
  "/console",
  "/actuator",
  "/server-status",
  "/_ignition",
  "/wlwmanifest.xml",
  "/sftp-config",
  "/api/v1",
  "/blog/wp-",
  "/2020/",
  "/2021/",
  "/2022/",
  "/2023/",
  "/2024/",
] as const;

// File extensions that are never served by this app — almost always probes.
const SUSPICIOUS_EXTENSION_RE =
  /\.(php|aspx?|jsp|cgi|env|bak|backup|old|orig|swp|sql|ya?ml|ini|conf|sh|log|db|sqlite)$/i;

/**
 * Proxy to handle locale-based routing and redirects (@opaso/i18n).
 *
 * - Redirects non-locale-prefixed paths to the appropriate locale (307,
 *   query kept).
 * - Priority: the shared `opaso-locale` cookie, then the old host-only
 *   `preferred-locale` cookie until the visitor's next page view migrates
 *   it (ADR-0006), then Accept-Language, then English.
 * - Preserves user's manual locale choice for paths that already include a locale prefix.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === "/cv/download") {
    return NextResponse.next();
  }

  if (
    SUSPICIOUS_PATTERNS.some((pattern) => pathname.startsWith(pattern)) ||
    SUSPICIOUS_EXTENSION_RE.test(pathname)
  ) {
    return new NextResponse(null, { status: 404 });
  }

  const routing = routeLocale(pathname, () =>
    detectLocale({
      stored: [
        req.cookies?.get(LOCALE_COOKIE)?.value,
        req.cookies?.get(LEGACY.localeCookie)?.value,
      ],
      acceptLanguage: req.headers.get("accept-language"),
    }),
  );

  // Locale already in the path: continue, forwarding the locale as a request
  // header for routes that get no params (app/global-not-found.tsx).
  if (routing.kind === "localized") {
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set(LOCALE_REQUEST_HEADER, routing.locale);
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const url = req.nextUrl.clone();
  url.pathname = routing.pathname;
  return NextResponse.redirect(url, { status: 307 });
}

/**
 * Configure which paths the proxy should run on.
 */
export const config = {
  matcher: [
    // Run on everything except internal Next paths, the api tree, and real
    // static assets. The previous `.*\\..*` exclusion was too broad: it
    // silently dropped probe paths (.php, .env, .bak, .aspx, ...) before
    // they ever reached this proxy, so the suspicious-pattern block below
    // never ran on them. We now exclude only known-safe asset extensions
    // so probe-style dotted paths fall through to be 404'd here.
    // `monitoring` is the Sentry tunnelRoute (next.config.mjs); it must reach
    // the Sentry rewrite unprefixed, not be redirected to /{locale}/monitoring.
    // Known localized routes are skipped too: the proxy runs as a Vercel
    // Function, so matching them billed CPU on every view and prefetch of an
    // otherwise static page just to set the locale header. Unknown paths
    // under a locale still match, so the 404 stays localized and probes are
    // still blocked. Must be a literal (Next reads it at build time);
    // test/unit/proxy-matcher.test.ts fails if a new route or locale is not
    // listed here.
    "/((?!api/|_next/static|_next/image|opengraph-image|monitoring(?:/|$)|(?:en|es)(?:/(?:accessibility|articles/8-agent-job-search-system|cookie-policy|cv(?:/download|/opengraph-image)?|found-luggage|lost-luggage|opengraph-image|privacy-policy|tech-stack|technical-governance))?$|.*\\.(?:png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|eot|css|js|mjs|map|webmanifest|xml|txt|json|pdf|mp4|webm|mp3|wav)$).*)",
  ],
};
