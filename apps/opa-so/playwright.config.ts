import { createPlaywrightConfig } from "@opaso/config/playwright";

// E2E (test/e2e), visual (test/visual) and accessibility (test/a11y) suites.
// Base: packages/config/playwright.mjs. Port 3100 by default, so the suite
// does not collide with a dev server on 3000.
export default createPlaywrightConfig({ defaultPort: 3100 });
