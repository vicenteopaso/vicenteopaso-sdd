import { baseConfig, prettierConfig } from "@opaso/config/eslint";

// Root files only (repo-level scripts and config). Each workspace under
// apps/ and packages/ has its own eslint.config.mjs, run by `turbo run lint`.
export default [
  { ignores: ["apps/**", "packages/**"] },
  ...baseConfig({ tsconfigRootDir: import.meta.dirname }),
  // No Next.js pages at the root.
  { rules: { "@next/next/no-html-link-for-pages": "off" } },
  prettierConfig,
];
