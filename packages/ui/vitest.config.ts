import { baseTestConfig } from "@opaso/config/vitest";
import { defineConfig } from "vitest/config";

// src/index.ts only re-exports.
const base = baseTestConfig({
  setupFiles: ["./test/setup.ts"],
  coverageExclude: ["src/index.ts"],
});

export default defineConfig({
  test: {
    ...base,
    coverage: {
      ...base.coverage,
      include: ["src/**"],
      // Ratchet, as in apps/opa-so: the uncovered parts are ContrastToggle's
      // guards for a detached button.
      thresholds: {
        lines: 100,
        statements: 98,
        branches: 96,
        functions: 100,
        autoUpdate: (newThreshold: number) => Math.floor(newThreshold),
      },
    },
  },
});
