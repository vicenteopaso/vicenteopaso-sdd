import { baseConfig, prettierConfig } from "./eslint.mjs";

export default [
  ...baseConfig({ tsconfigRootDir: import.meta.dirname }),
  {
    // Every file here is tooling config, so the config-file exceptions apply.
    files: ["**/*.{js,mjs,cjs,ts,mts}"],
    rules: {
      "no-console": "off",
      "no-restricted-globals": "off",
      "security/detect-non-literal-fs-filename": "off",
      "security/detect-non-literal-regexp": "off",
      // No Next.js pages here.
      "@next/next/no-html-link-for-pages": "off",
    },
  },
  {
    // Lighthouse CI loads lighthouse.cjs with require().
    files: ["**/*.cjs"],
    languageOptions: { sourceType: "commonjs" },
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  prettierConfig,
];
