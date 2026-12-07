import type { Page } from "@playwright/test";

/**
 * Seed a shared preference cookie before any page script runs, the way a
 * returning visitor arrives (ADR-0006).
 */
async function seedPreference(page: Page, name: string, value: string) {
  await page.addInitScript(
    ([n, v]) => {
      document.cookie = `${n}=${v}; Path=/; SameSite=Lax`;
    },
    [name, value],
  );
}

export async function setTheme(page: Page, theme: "light" | "dark") {
  await seedPreference(page, "opaso-theme", theme);
  await page.emulateMedia({ colorScheme: theme });
}

export async function setContrastHigh(page: Page) {
  await seedPreference(page, "opaso-contrast", "more");
}
