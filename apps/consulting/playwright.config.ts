import { createPlaywrightConfig } from "@opaso/config/playwright";

// E2E (test/e2e) and accessibility (test/a11y) suites. Base:
// packages/config/playwright.mjs. Port 3200, so it runs beside opa.so (3100).
export default createPlaywrightConfig({ defaultPort: 3200 });
