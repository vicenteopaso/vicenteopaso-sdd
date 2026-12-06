import type { NextConfig } from "next";
import { afterEach, describe, expect, it, vi } from "vitest";

type HeaderRule = {
  source: string;
  headers: { key: string; value: string }[];
};

async function productionHeaders(): Promise<HeaderRule[]> {
  vi.resetModules();
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("SENTRY_DSN", "");
  vi.stubEnv("NEXT_PUBLIC_SENTRY_DSN", "");
  vi.stubEnv("SENTRY_AUTH_TOKEN", "");
  // @ts-expect-error -- next.config.mjs is untyped JS (JSDoc NextConfig)
  const mod: { default: NextConfig } = await import("../../next.config.mjs");
  return ((await mod.default.headers?.()) ?? []) as HeaderRule[];
}

function cacheControlFor(rules: HeaderRule[], source: string) {
  return rules
    .find((rule) => rule.source === source)
    ?.headers.find((h) => h.key === "Cache-Control")?.value;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("next.config.mjs cache headers", () => {
  it("lets browsers reuse icons and favicons instead of revalidating every view", async () => {
    const rules = await productionHeaders();
    const icons = "public, max-age=86400, stale-while-revalidate=604800";

    expect(
      cacheControlFor(rules, "/:dir(png|apple|maskable|svg|social)/:path*"),
    ).toBe(icons);
    expect(
      cacheControlFor(
        rules,
        "/:file(favicon.ico|favicon.svg|apple-touch-icon.png)",
      ),
    ).toBe(icons);
  });

  it("keeps versioned assets and fonts immutable", async () => {
    const rules = await productionHeaders();
    const immutable = "public, max-age=31536000, immutable";

    expect(cacheControlFor(rules, "/assets/:path*")).toBe(immutable);
    expect(cacheControlFor(rules, "/fonts/:path*")).toBe(immutable);
  });
});

describe("next.config.mjs security headers", () => {
  // The exact values opa.so served before the shared base (SEC-01): moving
  // onto packages/config must not change a byte.
  it("sends the same security headers as before the shared base", async () => {
    const global = (await productionHeaders()).find(
      (rule) => rule.source === "/(.*)",
    );
    expect(global?.headers).toEqual([
      {
        key: "Content-Security-Policy",
        value:
          "default-src 'self'; script-src 'self' https://challenges.cloudflare.com https://browser.sentry-cdn.com 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; worker-src 'self' blob:; frame-src https://challenges.cloudflare.com; connect-src 'self' https://challenges.cloudflare.com https://formspree.io https://*.ingest.sentry.io https://*.ingest.eu.sentry.io https://*.ingest.de.sentry.io; form-action 'self' https://formspree.io; base-uri 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
      },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value: "geolocation=(), microphone=(), camera=(), interest-cohort=()",
      },
      {
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains; preload",
      },
    ]);
  });
});
