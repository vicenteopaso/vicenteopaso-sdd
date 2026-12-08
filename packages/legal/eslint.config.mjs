import { baseConfig, prettierConfig } from "@opaso/config/eslint";

// legal may import i18n, for the Locale type (plan §1.1, ADR-0005).
export default [
  ...baseConfig({
    tsconfigRootDir: import.meta.dirname,
    boundaries: { allow: ["i18n"] },
  }),
  { rules: { "@next/next/no-html-link-for-pages": "off" } },
  prettierConfig,
];
