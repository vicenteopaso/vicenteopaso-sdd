import { baseConfig, prettierConfig } from "@opaso/config/eslint";

// Base rules, guardrails and workspace boundaries: packages/config/eslint.mjs.
export default [
  ...baseConfig({ tsconfigRootDir: import.meta.dirname }),
  {
    // Reads navigator and a Playwright flag once, in an effect, to skip
    // Speed Insights in automated browsers (as opa.so's AnalyticsWrapper).
    files: ["app/components/SpeedInsightsWrapper.tsx"],
    rules: {
      "no-restricted-globals": "off",
    },
  },
  prettierConfig,
];
