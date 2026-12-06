import { baseConfig, prettierConfig } from "@opaso/config/eslint";

// preferences imports no other package (plan §1.1, ADR-0005).
export default [
  ...baseConfig({ tsconfigRootDir: import.meta.dirname }),
  { rules: { "@next/next/no-html-link-for-pages": "off" } },
  prettierConfig,
];
