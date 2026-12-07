import { baseTestConfig } from "@opaso/config/vitest";
import path from "path";
import { defineConfig } from "vitest/config";

// Base: packages/config/vitest.mjs. Pages and the layout are covered by the
// E2E and a11y suites, which render them in a browser.
const base = baseTestConfig({
  setupFiles: ["./test/setup-vitest.ts"],
  coverageExclude: [
    "app/**/layout.tsx",
    "app/**/page.tsx",
    "app/global-not-found.tsx",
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
      thresholds: {
        lines: 100,
        statements: 97,
        branches: 100,
        functions: 90,
        autoUpdate: (newThreshold: number) => Math.floor(newThreshold),
      },
    },
  },
});
