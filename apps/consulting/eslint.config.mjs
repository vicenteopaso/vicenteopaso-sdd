import { baseConfig, prettierConfig } from "@opaso/config/eslint";

// Base rules, guardrails and workspace boundaries: packages/config/eslint.mjs.
export default [
  ...baseConfig({ tsconfigRootDir: import.meta.dirname }),
  prettierConfig,
];
