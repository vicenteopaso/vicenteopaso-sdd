// Shared ESLint base for every workspace (ADR-0005). The rules are the ones
// opa.so used before the monorepo conversion; each app adds only its own
// file-specific overrides on top. Rationale for the guardrails:
// docs/FORBIDDEN_PATTERNS.md and docs/AI_GUARDRAILS.md.
import js from "@eslint/js";
import nextPlugin from "@next/eslint-plugin-next";
import prettierConfig from "eslint-config-prettier";
import jsxA11y from "eslint-plugin-jsx-a11y";
import security from "eslint-plugin-security";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import globals from "globals";
import tseslint from "typescript-eslint";

import { workspaceBoundaries } from "./eslint-boundaries.mjs";
import { noColourLiterals } from "./eslint-colour-literals.mjs";

export const ignores = [
  "**/.next/**",
  "**/node_modules/**",
  "**/.turbo/**",
  "coverage/**",
  ".next-env.d.ts",
  ".claude/worktrees/**",
];

const guardrailRules = {
  // TypeScript guardrails
  "@typescript-eslint/consistent-type-imports": "error",
  "@typescript-eslint/explicit-function-return-type": "off",
  "@typescript-eslint/no-explicit-any": "error",
  "@typescript-eslint/no-non-null-assertion": "warn",
  "@typescript-eslint/no-unused-vars": [
    "error",
    {
      argsIgnorePattern: "^_",
      caughtErrorsIgnorePattern: "^_",
      varsIgnorePattern: "^_",
    },
  ],

  // Import sorting
  "simple-import-sort/imports": "error",
  "simple-import-sort/exports": "error",

  // No console in production code
  "no-console": "error",

  // Restrict document/window in React components
  "no-restricted-globals": [
    "error",
    {
      name: "document",
      message:
        "Avoid direct DOM access in React components. Use refs or state. See docs/FORBIDDEN_PATTERNS.md",
    },
    {
      name: "window",
      message:
        "Avoid direct window access in React components. Use refs or state. See docs/FORBIDDEN_PATTERNS.md",
    },
  ],

  // Banned syntax patterns and hardcoded secrets
  "no-restricted-syntax": [
    "error",
    {
      selector: "TSTypeReference[typeName.name='any']",
      message:
        "Don't use 'any' type. Use 'unknown' with type guards or define proper types. See docs/FORBIDDEN_PATTERNS.md",
    },
    {
      selector: "TSAsExpression > TSAnyKeyword",
      message:
        "Don't cast to 'any'. Use proper type assertions or type guards. See docs/FORBIDDEN_PATTERNS.md",
    },
    {
      selector: "Literal[value=/ghp_[a-zA-Z0-9]{36,}/]",
      message:
        "Potential GitHub Personal Access Token detected. Use environment variables instead.",
    },
    {
      selector: "Literal[value=/ghs_[a-zA-Z0-9]{36,}/]",
      message:
        "Potential GitHub OAuth Token detected. Use environment variables instead.",
    },
    {
      selector: "Literal[value=/sk-[a-zA-Z0-9]{20,}/]",
      message:
        "Potential OpenAI API Key detected. Use environment variables instead.",
    },
    {
      selector: "Literal[value=/AKIA[0-9A-Z]{16}/]",
      message:
        "Potential AWS Access Key ID detected. Use environment variables instead.",
    },
    {
      selector: "Literal[value=/xox[baprs]-[0-9a-zA-Z]{10,}/]",
      message:
        "Potential Slack token detected. Use environment variables instead.",
    },
    {
      selector: "Literal[value=/^[a-f0-9]{128,}$/]",
      message:
        "Very long hexadecimal string detected. If this is a secret, use environment variables.",
    },
  ],

  // Security rules
  "security/detect-unsafe-regex": "error",
  "security/detect-buffer-noassert": "error",
  "security/detect-child-process": "warn",
  "security/detect-disable-mustache-escape": "error",
  "security/detect-eval-with-expression": "error",
  "security/detect-new-buffer": "error",
  "security/detect-no-csrf-before-method-override": "error",
  "security/detect-non-literal-regexp": "warn",
  "security/detect-non-literal-require": "warn",
  "security/detect-pseudoRandomBytes": "error",
  "security/detect-possible-timing-attacks": "warn",
  "security/detect-object-injection": "off",
  "security/detect-non-literal-fs-filename": "off",

  // Empty catch blocks hide failures
  "no-empty": ["warn", { allowEmptyCatch: false }],
};

/**
 * The base config for a Next.js workspace.
 *
 * @param {{ tsconfigRootDir: string, boundaries?: { allow?: string[] } }} options
 *   `tsconfigRootDir` is the workspace directory (`import.meta.dirname`).
 *   `boundaries.allow` lists the `@opaso/*` packages a package may import
 *   (plan §1.1); apps may import any package.
 */
export function baseConfig({ tsconfigRootDir, boundaries = {} }) {
  return [
    { ignores },
    {
      languageOptions: {
        globals: { ...globals.browser, ...globals.node },
      },
      linterOptions: { reportUnusedDisableDirectives: false },
    },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    nextPlugin.configs["core-web-vitals"],
    jsxA11y.flatConfigs.recommended,
    {
      plugins: { "simple-import-sort": simpleImportSort, security },
      rules: guardrailRules,
    },
    {
      // Type-aware rules (need the TypeScript project service)
      files: ["**/*.ts", "**/*.tsx"],
      languageOptions: {
        parserOptions: { projectService: true, tsconfigRootDir },
      },
      rules: {
        "@typescript-eslint/no-misused-promises": [
          "error",
          { checksVoidReturn: { attributes: false } },
        ],
      },
    },
    {
      // Workspace dependency rules (plan §1.1, ADR-0005) and the ban on
      // colour literals outside packages/tokens (spec PAGE-05, ADR-0007)
      plugins: {
        opaso: {
          rules: {
            "workspace-boundaries": workspaceBoundaries,
            "no-colour-literals": noColourLiterals,
          },
        },
      },
      rules: {
        "opaso/workspace-boundaries": [
          "error",
          { allow: boundaries.allow ?? [] },
        ],
        "opaso/no-colour-literals": "error",
      },
    },
    {
      // Scripts and config files: CLI output and direct Node.js APIs
      files: ["scripts/**/*.{js,mjs,ts}", "*.config.{js,mjs,ts}"],
      rules: {
        "no-console": "off",
        "security/detect-non-literal-require": "off",
        "security/detect-child-process": "off",
        "security/detect-non-literal-fs-filename": "off",
        "security/detect-non-literal-regexp": "off",
        "security/detect-unsafe-regex": "off",
        "no-restricted-globals": "off",
      },
    },
    {
      // Tests: console, DOM access and loose typing for mocks
      files: ["test/**/*.{ts,tsx}", "**/*.test.{ts,tsx}", "**/*.spec.{ts,tsx}"],
      rules: {
        "no-console": "off",
        "no-restricted-globals": "off",
        "@typescript-eslint/no-explicit-any": "off",
        "no-restricted-syntax": "off",
        // Tests assert the palette's actual values (contrast ratios, OG and
        // manifest colours).
        "opaso/no-colour-literals": "off",
      },
    },
    {
      // Next.js type definitions
      files: ["next-env.d.ts"],
      rules: { "@typescript-eslint/triple-slash-reference": "off" },
    },
  ];
}

/** Last in every config: turns off rules that conflict with Prettier. */
export { prettierConfig };
