import { expect, type Page, test } from "@playwright/test";

import { setContrastHigh, setTheme } from "../support/preferences";

const cookie = async (page: Page, name: string): Promise<string | undefined> =>
  (await page.context().cookies()).find((c) => c.name === name)?.value;

test("a stored dark theme and High Contrast apply before first paint", async ({
  page,
}) => {
  await setTheme(page, "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await setContrastHigh(page);
  await page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => {
      (window as unknown as { __firstPaint: object }).__firstPaint = {
        dark: document.documentElement.classList.contains("dark"),
        contrast: document.documentElement.dataset.contrast,
      };
    });
  });
  // With the app's JavaScript blocked, only the inline init script runs.
  await page.route("**/_next/static/chunks/**", (route) => route.abort());
  await page.goto("/en");
  expect(
    await page.evaluate(
      () => (window as unknown as { __firstPaint: object }).__firstPaint,
    ),
  ).toEqual({ dark: true, contrast: "more" });
});

test("the toggles store the shared cookies", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/en");

  await page.getByRole("button", { name: "Toggle color theme" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  expect(await cookie(page, "opaso-theme")).toBe("dark");

  const contrast = page.getByRole("button", { name: "High contrast" });
  await contrast.click();
  await expect(contrast).toHaveAttribute("aria-pressed", "true");
  expect(await cookie(page, "opaso-contrast")).toBe("more");
});

test("visiting a locale stores it in the shared language cookie", async ({
  page,
}) => {
  await page.goto("/es");
  await expect.poll(() => cookie(page, "opaso-locale")).toBe("es");
});
