import { expect, test } from "@playwright/test";

import en from "../../i18n/en/ui.json" with { type: "json" };
import es from "../../i18n/es/ui.json" with { type: "json" };

const CONSULTING = "https://consulting.opa.so";

test.describe("/consulting redirects (OPA-01)", () => {
  for (const [from, to] of [
    ["/consulting", `${CONSULTING}/`],
    ["/consulting?utm_source=mail&x=1", `${CONSULTING}/?utm_source=mail&x=1`],
    ["/consulting/rates", `${CONSULTING}/rates`],
    ["/consulting/en/rates?x=1", `${CONSULTING}/en/rates?x=1`],
    ["/en/consulting", `${CONSULTING}/en`],
    ["/en/consulting?x=1", `${CONSULTING}/en?x=1`],
    ["/es/consulting", `${CONSULTING}/es`],
    ["/es/consulting/rates?a=b", `${CONSULTING}/es/rates?a=b`],
  ] as const) {
    test(`${from} → ${to}, 308, query kept`, async ({ request }) => {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status()).toBe(308);
      // Compare as URLs: Next may write the bare origin with or without "/".
      expect(new URL(response.headers().location).href).toBe(new URL(to).href);
    });
  }
});

test.describe("links to the consulting site (OPA-02)", () => {
  for (const [locale, copy] of [
    ["en", en],
    ["es", es],
  ] as const) {
    const url = (medium: string) =>
      `${CONSULTING}/${locale}?utm_source=opa.so&utm_medium=${medium}`;

    test(`/${locale}: nav, What I do and footer, each tagged`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`/${locale}`);

      const nav = page
        .locator("header")
        .getByRole("link", { name: copy["nav.consulting"] });
      await expect(nav).toBeVisible();
      await expect(nav).toHaveAttribute("href", url("nav"));

      const section = page
        .locator("#what-i-do")
        .getByRole("link", { name: copy["focus.consultingLink"] });
      await expect(section).toHaveAttribute("href", url("section"));
      await expect(page.locator("#what-i-do")).toContainText(
        copy["focus.consulting"],
      );

      const footer = page
        .locator("footer")
        .getByRole("link", { name: copy["footer.consulting"] });
      await expect(footer).toHaveAttribute("href", url("footer"));
    });
  }

  test("narrow screens drop the nav item; the footer still links", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/es");
    await expect(
      page.locator("header").getByRole("link", { name: es["nav.consulting"] }),
    ).toBeHidden();
    await expect(
      page
        .locator("footer")
        .getByRole("link", { name: es["footer.consulting"] }),
    ).toBeVisible();
  });
});
