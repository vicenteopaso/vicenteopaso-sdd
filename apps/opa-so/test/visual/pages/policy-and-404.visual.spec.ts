import { expect, type Page, test } from "@playwright/test";

import { setThemeDark, setThemeLight } from "../utils";

// Regression checks for the monorepo conversion (docs/specs/consulting-opa-so,
// spec §7.1): a markdown policy page and the localized 404, in both themes,
// at a phone and a desktop width. Home and CV are covered by their own specs.

const viewports = [
  { name: "360", width: 360, height: 800 },
  { name: "1280", width: 1280, height: 800 },
] as const;

const themes = [
  { name: "light", apply: setThemeLight },
  { name: "dark", apply: setThemeDark },
] as const;

const pages = [
  {
    name: "privacy-policy",
    path: "/en/privacy-policy",
    ready: (page: Page) =>
      page.getByRole("heading", { level: 1, name: "Privacy Policy" }),
  },
  {
    name: "not-found",
    path: "/en/this-page-does-not-exist",
    ready: (page: Page) => page.getByRole("heading", { level: 1 }),
  },
] as const;

test.describe("Policy page and 404 visual regression", () => {
  for (const target of pages) {
    for (const theme of themes) {
      for (const viewport of viewports) {
        test(`${target.name} ${theme.name} ${viewport.name}px`, async ({
          page,
        }) => {
          await theme.apply(page);
          await page.setViewportSize({
            width: viewport.width,
            height: viewport.height,
          });
          await page.goto(target.path);
          await expect(target.ready(page)).toBeVisible();
          await page.evaluate(() => document.fonts.ready);

          await expect(page).toHaveScreenshot(
            `${target.name}-${theme.name}-${viewport.name}.png`,
            {
              fullPage: true,
              animations: "disabled",
              // The footer prints the current year.
              mask: [page.locator(".v3-footer-copyright")],
            },
          );
        });
      }
    }
  }
});
