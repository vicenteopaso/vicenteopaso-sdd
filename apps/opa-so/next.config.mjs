import { securityHeaders as buildSecurityHeaders } from "@opaso/config/security-headers";
import { withSentryConfig } from "@sentry/nextjs/config";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";

import { consultingRedirects } from "./lib/consulting-redirects.mjs";

// The monorepo root: pnpm keeps dependencies (next included) in the root
// node_modules, so Turbopack and output file tracing must see the whole
// workspace, not just this app (ADR-0005).
const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

const isProd = process.env.NODE_ENV === "production";

// Shared security-header base (packages/config, SEC-01) plus the origins
// opa.so talks to.
const securityHeaders = buildSecurityHeaders({
  // Cloudflare Turnstile, and the Sentry CDN (Session Replay is lazy-loaded
  // from there — see instrumentation-client.ts).
  script: [
    "https://challenges.cloudflare.com",
    "https://browser.sentry-cdn.com",
  ],
  // The WebMCP polyfill (@mcp-b/global, lib/webmcp.ts) spins up a blob:
  // worker internally. Without worker-src, that falls back to script-src,
  // which doesn't include 'blob:' and blocks it — so this is scoped
  // narrowly to same-origin + blob: rather than widened globally.
  worker: ["blob:"],
  // Turnstile frames.
  frame: ["https://challenges.cloudflare.com"],
  // Turnstile, Formspree, and Sentry error reporting via the global/EU/DE
  // ingest endpoints.
  connect: [
    "https://challenges.cloudflare.com",
    "https://formspree.io",
    "https://*.ingest.sentry.io",
    "https://*.ingest.eu.sentry.io",
    "https://*.ingest.de.sentry.io",
  ],
  // Where forms can POST to.
  formAction: ["https://formspree.io"],
});

const iconCacheControl = "public, max-age=86400, stale-while-revalidate=604800";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Browser code only sees NEXT_PUBLIC_* vars, so the per-environment
  // SENTRY_ENVIRONMENT label is inlined for instrumentation-client.ts.
  // Without this, preview deployments reported client events as "production".
  env: {
    NEXT_PUBLIC_SENTRY_ENVIRONMENT: process.env.SENTRY_ENVIRONMENT ?? "",
  },
  // experimental.inlineCss is deliberately off. Besides the <style> tag it
  // serialises the ~110 KB stylesheet into the RSC payload, so every page
  // shipped the CSS twice and mobile spent ~700 ms parsing the HTML document.
  experimental: {
    // Required because the root layout lives under app/[lang] (per-locale
    // <html lang>); app/global-not-found.tsx renders unmatched URLs. ADR-0004.
    globalNotFound: true,
  },
  typedRoutes: true,
  // Shared workspace packages ship TypeScript source (ADR-0005).
  transpilePackages: [
    "@opaso/i18n",
    "@opaso/identity",
    "@opaso/preferences",
    "@opaso/tokens",
    "@opaso/ui",
  ],
  turbopack: {
    root: workspaceRoot,
  },
  outputFileTracingRoot: workspaceRoot,
  // sharp and its prebuilt libvips binaries (~20 MB) only compress the Open
  // Graph images (lib/png-compression.ts), and those are prerendered at build
  // time (revalidate = false, static params only), where node_modules has
  // sharp. No deployed function runs it, yet every page imports that module
  // for its metadata, so the trace would ship sharp in every function of
  // every retained deployment (Vercel Function storage). sharp loads lazily
  // (lib/png-optimize.mjs), so leaving it out breaks no module load; if an OG
  // route ever ran, it would serve the uncompressed PNG. Checked after each
  // build by scripts/check-function-traces.mjs.
  outputFileTracingExcludes: {
    "/**": [
      "../../node_modules/.pnpm/sharp@*/**",
      "../../node_modules/.pnpm/@img+sharp-*/**",
      "../../node_modules/.pnpm/node_modules/sharp",
      "../../node_modules/.pnpm/next@*/node_modules/sharp",
      ".next/node_modules/sharp-*",
    ],
  },
  // Enable browser source maps in production builds to support debugging
  // stack traces with original TypeScript line numbers (see docs/ERROR_HANDLING.md).
  productionBrowserSourceMaps: true,
  images: {
    localPatterns: [
      {
        pathname: "/assets/images/**",
        // Omit 'search' to allow any query string (e.g., ?v=1 for cache busting)
      },
    ],
  },
  async redirects() {
    return consultingRedirects;
  },
  async headers() {
    if (!isProd) {
      // In development, avoid setting CSP and other security headers so
      // that tooling, extensions, and dev-only scripts don't trigger
      // noisy console errors or interfere with DX.
      return [];
    }

    return [
      // Global security headers
      {
        source: "/(.*)",
        headers: securityHeaders,
      },

      // Other static assets: long-lived, immutable
      {
        source: "/assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },

      // Fonts: long-lived, immutable
      {
        source: "/fonts/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },

      // Icons and favicons. Their URLs aren't content-hashed (some are
      // ?v=-versioned), so not immutable — but without a max-age Vercel
      // serves public/ files as max-age=0, must-revalidate and every page
      // view re-requests them from the edge. A day fresh plus a week of
      // background revalidation keeps updates prompt and drops those
      // repeat edge requests.
      {
        source: "/:dir(png|apple|maskable|svg|social)/:path*",
        headers: [{ key: "Cache-Control", value: iconCacheControl }],
      },
      {
        source: "/:file(favicon.ico|favicon.svg|apple-touch-icon.png)",
        headers: [{ key: "Cache-Control", value: iconCacheControl }],
      },
    ];
  },
};

// Sentry configuration options
// See: https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/
const sentryWebpackPluginOptions = {
  // Suppress all Sentry warnings and errors during the build
  silent: true,

  // Organization and project for uploading source maps
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,

  // Auth token is required for uploading source maps
  authToken: process.env.SENTRY_AUTH_TOKEN,

  // Source maps configuration
  sourcemaps: {
    // Automatically delete source maps after upload to avoid exposing them to users
    // (default since @sentry/nextjs v8.0.0)
    deleteSourcemapsAfterUpload: true,

    // Disable source map generation if no auth token is provided
    disable: !process.env.SENTRY_AUTH_TOKEN,
  },

  // Additional configuration options
  widenClientFileUpload: true,
  tunnelRoute: "/monitoring",
  hideSourceMaps: true,
  // disableLogger is deprecated; use webpack.treeshake.removeDebugLogging instead
  webpack: {
    treeshake: {
      removeDebugLogging: true,
    },
  },
};

// Only apply Sentry config if the minimum required env vars are set
// This prevents build warnings when Sentry is not configured
const shouldUseSentry =
  process.env.SENTRY_DSN ||
  process.env.NEXT_PUBLIC_SENTRY_DSN ||
  (process.env.SENTRY_AUTH_TOKEN &&
    process.env.SENTRY_ORG &&
    process.env.SENTRY_PROJECT);

export default shouldUseSentry
  ? withSentryConfig(nextConfig, sentryWebpackPluginOptions)
  : nextConfig;
