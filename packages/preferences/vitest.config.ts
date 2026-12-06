import { baseTestConfig } from "@opaso/config/vitest";
import { defineConfig } from "vitest/config";

const base = baseTestConfig();

export default defineConfig({
  test: {
    ...base,
    environment: "jsdom",
    coverage: {
      ...base.coverage,
      include: ["src/**"],
      thresholds: {
        lines: 100,
        statements: 100,
        branches: 100,
        functions: 100,
        autoUpdate: (newThreshold: number) => Math.floor(newThreshold),
      },
    },
  },
});
