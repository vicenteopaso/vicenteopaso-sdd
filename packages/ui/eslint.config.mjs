import { baseConfig, prettierConfig } from "@opaso/config/eslint";

// ui may import tokens, i18n and preferences (plan §1.1, ADR-0005).
export default [
  ...baseConfig({
    tsconfigRootDir: import.meta.dirname,
    boundaries: { allow: ["tokens", "i18n", "preferences"] },
  }),
  { rules: { "@next/next/no-html-link-for-pages": "off" } },
  {
    // The locale provider stores the language cookie from an effect, where
    // no element ref is available to reach the document through.
    files: ["src/LocaleProvider.tsx"],
    rules: { "no-restricted-globals": "off" },
  },
  prettierConfig,
];
