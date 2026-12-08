import { securityHeaders as buildSecurityHeaders } from "@opaso/config/security-headers";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";

// The monorepo root: pnpm keeps dependencies (next included) in the root
// node_modules, so Turbopack and output file tracing must see the whole
// workspace, not just this app (ADR-0005).
const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

const isProd = process.env.NODE_ENV === "production";

// Shared security-header base (packages/config, SEC-01) plus the Cal.com
// origin the booking popup needs (BOOK-05, ADR-0009): app.cal.com serves
// the embed script and the booking page it frames (checked against the live
// embed, 2026-12-07). The script makes no requests of its own, so
// connect-src stays 'self'.
const cspSources = {
  script: ["https://app.cal.com"],
  frame: ["https://app.cal.com"],
};
const securityHeaders = buildSecurityHeaders(cspSources);

// The rate card is unlisted, not secret (ROUTE-04): the page's robots meta
// and this header both say noindex, nofollow.
const rateCardRobots = { key: "X-Robots-Tag", value: "noindex, nofollow" };

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    // The root layout lives under app/[lang] (per-locale <html lang>);
    // app/global-not-found.tsx renders unmatched URLs (ADR-0004).
    globalNotFound: true,
  },
  typedRoutes: true,
  // Shared workspace packages ship TypeScript source (ADR-0005).
  transpilePackages: [
    "@opaso/i18n",
    "@opaso/identity",
    "@opaso/legal",
    "@opaso/preferences",
    "@opaso/tokens",
    "@opaso/ui",
  ],
  turbopack: {
    root: workspaceRoot,
  },
  outputFileTracingRoot: workspaceRoot,
  async headers() {
    // The MCP endpoint serves JSON only: nothing to load, frame or run
    // (MCP-04). Later rules win, so this replaces the pages' CSP there.
    const mcp = {
      source: "/mcp",
      headers: [
        {
          key: "Content-Security-Policy",
          value: "default-src 'none'; frame-ancestors 'none'",
        },
      ],
    };
    const robots = {
      source: "/:lang(en|es)/rates",
      headers: [rateCardRobots],
    };
    if (!isProd) {
      // In development, skip CSP and the other security headers so dev
      // tooling works; the robots header still applies.
      return [robots];
    }
    return [{ source: "/(.*)", headers: securityHeaders }, robots, mcp];
  },
};

export default nextConfig;
