/* eslint-disable @typescript-eslint/no-require-imports -- Lighthouse CI
   loads this config with require(), so it must stay CommonJS. */
const { createLighthouseConfig } = require("@opaso/config/lighthouse");
/* eslint-enable @typescript-eslint/no-require-imports */

// Base, budgets and the device switch: packages/config/lighthouse.cjs.
// Lighthouse CI runs from the repository root, so the app is started by
// name. The rate card is noindex, so the base skips its SEO checks.
// Category targets from spec §7.2 (SEO ≥ 95 is the shared default). As on
// opa.so, mobile Performance warns rather than fails (the base's mobileGap).
module.exports = createLighthouseConfig({
  appDir: __dirname,
  port: 3200,
  fallbackRoutes: ["/en", "/en/rates"],
  locales: ["en", "es"],
  startCommand: "pnpm --filter consulting start",
  minScores: { performance: 0.95, accessibility: 1, bestPractices: 0.95 },
});
