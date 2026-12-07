import { securityHeaders as buildSecurityHeaders } from "@opaso/config/security-headers";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";

// The monorepo root: pnpm keeps dependencies (next included) in the root
// node_modules, so Turbopack and output file tracing must see the whole
// workspace, not just this app (ADR-0005).
const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

const isProd = process.env.NODE_ENV === "production";

// Shared security-header base (packages/config, SEC-01). The scaffold loads
// nothing from another origin, so it adds none; Cal.com is added with the
// booking link (phase 6, ADR-0009).
const securityHeaders = buildSecurityHeaders();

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
    "@opaso/preferences",
    "@opaso/tokens",
    "@opaso/ui",
  ],
  turbopack: {
    root: workspaceRoot,
  },
  outputFileTracingRoot: workspaceRoot,
  async headers() {
    const robots = {
      source: "/:lang(en|es)/rates",
      headers: [rateCardRobots],
    };
    if (!isProd) {
      // In development, skip CSP and the other security headers so dev
      // tooling works; the robots header still applies.
      return [robots];
    }
    return [{ source: "/(.*)", headers: securityHeaders }, robots];
  },
};

export default nextConfig;
