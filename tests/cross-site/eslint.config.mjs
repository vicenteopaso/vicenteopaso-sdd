import { baseConfig, prettierConfig } from "@opaso/config/eslint";

// A Playwright suite, not a Next.js app: no pages directory to link to.
export default [
  ...baseConfig({ tsconfigRootDir: import.meta.dirname }),
  { rules: { "@next/next/no-html-link-for-pages": "off" } },
  prettierConfig,
];
