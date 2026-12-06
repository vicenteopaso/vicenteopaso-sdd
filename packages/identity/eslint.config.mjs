import { baseConfig, prettierConfig } from "@opaso/config/eslint";

// identity imports no other package (plan §1.1, spec D-11).
export default [
  ...baseConfig({ tsconfigRootDir: import.meta.dirname }),
  { rules: { "@next/next/no-html-link-for-pages": "off" } },
  prettierConfig,
];
