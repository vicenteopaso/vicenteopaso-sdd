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
