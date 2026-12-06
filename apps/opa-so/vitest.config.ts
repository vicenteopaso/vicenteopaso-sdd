import { baseTestConfig } from "@opaso/config/vitest";
import path from "path";
import { defineConfig } from "vitest/config";

// Base: packages/config/vitest.mjs. Only opa.so's own exclusions and
// thresholds live here.
const base = baseTestConfig({
  setupFiles: ["./test/setup-vitest.ts"],
  coverageExclude: [
    "tailwind.config.*",
    // Low-value or infra files that we don't track coverage for
    "app/config/**",
    "app/components/Header.tsx",
    "app/components/Footer.tsx",
    "app/components/ThemeProvider.tsx",
    // Static content and policy surfaces that are covered indirectly via E2E
    "app/api/content/**",

    "app/components/ImpactCards.tsx",
    "app/components/GetInTouchSection.tsx",
    "app/**/cookie-policy/**",
    "app/**/privacy-policy/**",
    "app/**/accessibility/**",
    "app/**/tech-stack/**",
    "app/**/technical-governance/**",
    "app/**/opengraph-image.*",
    "app/**/layout.tsx",
    "app/**/page.tsx",
    "app/**/cv/**",
    "app/global-error.tsx",
    "lib/analytics.*",
    "lib/i18n/index.ts",
    "sentry.*.config.*",
  ],
});

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./"),
    },
  },
  test: {
    ...base,
    coverage: {
      ...base.coverage,
      // Ratchet: the minimums sit at current coverage, rounded down, so any
      // drop fails CI. When a full `pnpm coverage` run beats them, Vitest
      // rewrites these numbers upwards (rounded down to whole percent);
      // commit that change with the PR. They never go below 90.
      thresholds: {
        lines: 98,
        statements: 98,
        branches: 92,
        functions: 98,
        autoUpdate: (newThreshold: number) => Math.floor(newThreshold),
      },
    },
  },
});
