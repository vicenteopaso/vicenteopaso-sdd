// Shared Vitest base (ADR-0005). Each app passes its own setup files,
// coverage exclusions and thresholds (never below 90%).
import { configDefaults } from "vitest/config";

/** Test files Playwright owns, never collected by Vitest. */
export const playwrightDirs = ["test/e2e/**", "test/visual/**", "test/a11y/**"];

/** Coverage exclusions shared by every workspace (tooling, not product). */
export const baseCoverageExclude = [
  "test/**",
  "playwright.config.*",
  "next.config.*",
  "lighthouserc.*",
  "postcss.config.*",
  "vitest.config.*",
  "**/*.d.ts",
  "**/*.json",
  "**/*.css",
  ".next/**",
  "coverage/**",
  "scripts/**",
];

/**
 * The `test` block for a workspace.
 *
 * Thresholds stay in each app's vitest.config.ts, written out literally:
 * Vitest's `autoUpdate` ratchet rewrites them there and can't follow a
 * function call.
 *
 * @param {{ setupFiles?: string[], coverageExclude?: string[] }} options
 */
export function baseTestConfig({ setupFiles = [], coverageExclude = [] } = {}) {
  return {
    environment: "jsdom",
    globals: true,
    testTimeout: 10000,
    setupFiles,
    exclude: [
      ...configDefaults.exclude,
      ...playwrightDirs,
      ".claude/worktrees/**",
    ],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov", "html", "json-summary", "json"],
      reportsDirectory: "./coverage",
      exclude: [...baseCoverageExclude, ...coverageExclude],
    },
  };
}
