import path from "path";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    testTimeout: 10000,
    setupFiles: ["./test/setup-vitest.ts"],
    exclude: [
      ...configDefaults.exclude,
      "test/e2e/**",
      "test/visual/**",
      "test/a11y/**",
      ".claude/worktrees/**",
    ],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov", "html", "json-summary", "json"],
      reportsDirectory: "./coverage",
      exclude: [
        "test/**",
        "playwright.config.*",
        "next.config.*",
        "tailwind.config.*",
        "lighthouserc.*",
        "**/*.d.ts",
        "**/*.json",
        "**/*.css",
        // Build artifacts and generated content
        ".next/**",
        "coverage/**",
        // Project scripts and tooling
        "scripts/**",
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
        "postcss.config.*",
        "vitest.config.*",
        "sentry.*.config.*",
      ],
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
