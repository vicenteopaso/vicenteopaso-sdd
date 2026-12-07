import { securityHeaders } from "@opaso/config/security-headers";
import type { NextConfig } from "next";
import { afterEach, describe, expect, it, vi } from "vitest";

type HeaderRule = { source: string; headers: { key: string; value: string }[] };

async function headerRules(env: "production" | "development") {
  vi.resetModules();
  vi.stubEnv("NODE_ENV", env);
  // @ts-expect-error -- next.config.mjs is untyped JS (JSDoc NextConfig)
  const mod: { default: NextConfig } = await import("../../next.config.mjs");
  return ((await mod.default.headers?.()) ?? []) as HeaderRule[];
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("next.config.mjs headers", () => {
  it("sends the shared security-header base on every path, plus only the Cal.com origin (SEC-01, BOOK-05)", async () => {
    const rules = await headerRules("production");
    const all = rules.find((rule) => rule.source === "/(.*)");
    expect(all?.headers).toEqual(
      securityHeaders({
        script: ["https://app.cal.com"],
        frame: ["https://app.cal.com"],
      }),
    );
    const csp = all?.headers.find(
      (h) => h.key === "Content-Security-Policy",
    )?.value;
    expect(csp).toContain(
      "script-src 'self' https://app.cal.com 'unsafe-inline'",
    );
    expect(csp).toContain("frame-src https://app.cal.com;");
    expect(csp).toContain("connect-src 'self';");
  });

  it("marks only the rate card noindex, nofollow (ROUTE-04)", async () => {
    for (const env of ["production", "development"] as const) {
      const rules = await headerRules(env);
      const robots = rules.filter((rule) =>
        rule.headers.some((h) => h.key === "X-Robots-Tag"),
      );
      expect(robots).toEqual([
        {
          source: "/:lang(en|es)/rates",
          headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
        },
      ]);
    }
  });

  it("leaves the security headers off in development", async () => {
    const rules = await headerRules("development");
    expect(rules.some((rule) => rule.source === "/(.*)")).toBe(false);
  });
});
