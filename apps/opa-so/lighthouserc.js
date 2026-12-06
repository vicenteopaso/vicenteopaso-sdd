/* eslint-disable @typescript-eslint/no-require-imports -- Lighthouse CI
   loads this config with require(), so it must stay CommonJS. */
const { createLighthouseConfig } = require("@opaso/config/lighthouse");
/* eslint-enable @typescript-eslint/no-require-imports */

// Base, budgets and the device switch: packages/config/lighthouse.cjs.
module.exports = createLighthouseConfig({
  appDir: __dirname,
  port: 3000,
  fallbackRoutes: ["/", "/cv"],
  // Must match lib/i18n (LIGHTHOUSE_LOCALES picks among these).
  locales: ["en", "es"],
});
