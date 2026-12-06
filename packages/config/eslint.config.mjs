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
    // The colour-literal rule has to name what it forbids, and its tests
    // feed it colour literals.
    files: ["eslint-colour-literals.mjs", "test/**/*.mjs"],
    rules: { "opaso/no-colour-literals": "off" },
  },
  {
    // Lighthouse CI loads lighthouse.cjs with require().
    files: ["**/*.cjs"],
    languageOptions: { sourceType: "commonjs" },
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  prettierConfig,
];
