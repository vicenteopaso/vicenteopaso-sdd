import { withSentryConfig } from "@sentry/nextjs/config";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";

// The monorepo root: pnpm keeps dependencies (next included) in the root
// node_modules, so Turbopack and output file tracing must see the whole
// workspace, not just this app (ADR-0005).
const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

const isProd = process.env.NODE_ENV === "production";

const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // Scripts: Next.js, Cloudflare Turnstile, inline Next/scripts, and the
      // Sentry CDN (Session Replay is lazy-loaded from there — see
      // instrumentation-client.ts)
      "script-src 'self' https://challenges.cloudflare.com https://browser.sentry-cdn.com 'unsafe-inline'",
      // Styles from self + inline (for Next.js style tags and Tailwind)
      "style-src 'self' 'unsafe-inline'",
      // Images from this origin or inlined as data URIs
      "img-src 'self' data:",
      // Fonts from self or inlined
      "font-src 'self' data:",
      // The WebMCP polyfill (@mcp-b/global, lib/webmcp.ts) spins up a blob:
      // worker internally. Without worker-src, that falls back to script-src,
      // which doesn't include 'blob:' and blocks it — so this is scoped
      // narrowly to same-origin + blob: rather than widened globally.
      "worker-src 'self' blob:",
      // Allow Turnstile frames
      "frame-src https://challenges.cloudflare.com",
      // XHR/fetch endpoints (includes Sentry error reporting via global/EU/DE ingest endpoints)
      "connect-src 'self' https://challenges.cloudflare.com https://formspree.io https://*.ingest.sentry.io https://*.ingest.eu.sentry.io https://*.ingest.de.sentry.io",
      // Where forms can POST to
      "form-action 'self' https://formspree.io",
      // Disallow changing base URL
      "base-uri 'self'",
      // Clickjacking protection (also see X-Frame-Options below)
      "frame-ancestors 'none'",
      // Enforce HTTPS for subresources when possible
      "upgrade-insecure-requests",
      // Note: Trusted Types enforcement is disabled for now because
      // Next.js and some dev tooling still use innerHTML/script.src
      // without providing TrustedHTML/TrustedScriptURL objects.
      // When the framework/tooling supports Trusted Types, you can
      // reintroduce directives like:
      //   require-trusted-types-for 'script'; trusted-types nextjs#bundler;
    ].join("; "),
  },
  {
    key: "Cross-Origin-Opener-Policy",
    value: "same-origin",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "geolocation=(), microphone=(), camera=(), interest-cohort=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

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
