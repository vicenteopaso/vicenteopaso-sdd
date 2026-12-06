import { baseConfig, prettierConfig } from "@opaso/config/eslint";

// Base rules, guardrails and workspace boundaries: packages/config/eslint.mjs.
// Only opa.so's file-specific exceptions live here.
export default [
  ...baseConfig({ tsconfigRootDir: import.meta.dirname }),
  {
    // API routes can use console.error for server-side logging
    files: ["app/api/**/*.ts"],
    rules: {
      "no-console": ["error", { allow: ["error"] }],
    },
  },
  {
    // Error logging utility needs console access
    files: ["lib/error-logging.ts"],
    rules: {
      "no-console": "off",
    },
  },
  {
    // Instrumentation files need console for debug output
    files: [
      "instrumentation.ts",
      "instrumentation-client.ts",
      "sentry.*.config.ts",
    ],
    rules: {
      "no-console": "off",
    },
  },
  {
    // Components that legitimately need window/document access for global
    // error handlers, browser API checks, third-party integration
    // (window.turnstile) and error recovery (window.location.reload)
    files: [
      "app/components/GlobalErrorHandler.tsx",
      "app/components/ImpactCards.tsx",
      "app/components/ReferencesCarousel.tsx",
      "app/components/ContactDialog.tsx",
      "app/components/V3ContactForm.tsx",
      "app/components/CvRefCard.tsx",
      "app/components/AnalyticsWrapper.tsx",
      "app/components/LocaleProvider.tsx",
      "app/components/FoundLuggageNotifier.tsx",
      "app/global-error.tsx",
      "app/components/ErrorBoundary.tsx",
    ],
    rules: {
      "no-restricted-globals": "off",
    },
  },
  prettierConfig,
];
