import { expect, test } from "@playwright/test";

import { setContrastHigh, setTheme } from "../support/preferences";

// The landing page in every presentation (D-06) at the two widths of the
// spec (360 px and 1280 px). Proportionate, not pixel-perfect (D-08): the
// shared tolerances in packages/config/playwright.mjs apply.
const MODES = [
  { name: "light", theme: "light", high: false },
  { name: "dark", theme: "dark", high: false },
  { name: "light-high-contrast", theme: "light", high: true },
  { name: "dark-high-contrast", theme: "dark", high: true },
] as const;

const WIDTHS = [
  { name: "mobile", width: 360, height: 800 },
  { name: "desktop", width: 1280, height: 900 },
] as const;

for (const mode of MODES) {
  for (const size of WIDTHS) {
    test(`landing (${mode.name}, ${size.width} px)`, async ({ page }) => {
      await page.setViewportSize({ width: size.width, height: size.height });
      await setTheme(page, mode.theme);
      if (mode.high) await setContrastHigh(page);
      await page.goto("/en");
      await page.evaluate(() => document.fonts.ready);

      await expect(page).toHaveScreenshot(
        `landing-${mode.name}-${size.name}.png`,
        { fullPage: true },
      );
    });
  }
}
