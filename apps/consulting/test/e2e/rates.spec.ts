import { expect, test } from "@playwright/test";

import { content } from "../../content";
import { booking } from "../../content/site";
import { routeCal } from "../support/cal";
import { setTheme } from "../support/preferences";

// The rate card (PAGE-02 to PAGE-04), its discovery booking (BOOK-01) and
// what keeps it unlisted (ROUTE-04, ADR-0008), against the production build.

const rates = content("en").rates;
const discovery = (locale: "en" | "es") =>
  `${booking.discovery[locale]}?utm_source=consulting.opa.so&utm_medium=rates&utm_content=${locale}`;

test.describe("rate card structure", () => {
  test("one h1, the price table, then the terms", async ({ page }) => {
    await page.goto("/en/rates");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText("Fixed scope. Fixed price.");
    const table = page.getByRole("table", { name: rates.table.label });
    await expect(table.getByRole("columnheader")).toHaveText([
      "ENGAGEMENT",
      "EFFORT",
      "SPAIN",
      "EU / UK",
      "US",
    ]);
    await expect(table.locator("[data-partner-row] s")).toHaveCount(3);
    await expect(page.locator("#terms dt")).toHaveText([
      "PAYMENT",
      "PARTNER RATE",
      "TIER",
      "ON-SITE",
      "ACCESS",
      "IP",
    ]);
  });

  test("at 360 px only the price table scrolls sideways (PAGE-04)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/en/rates");
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);

    const scroller = page.getByRole("region", { name: rates.table.label });
    const scrolls = await scroller.evaluate(
      (box) => box.scrollWidth > box.clientWidth,
    );
    expect(scrolls).toBe(true);

    // Keyboard users reach the box and scroll it with the arrow keys.
    await scroller.focus();
    await page.keyboard.press("ArrowRight");
    await expect
      .poll(() => scroller.evaluate((box) => box.scrollLeft))
      .toBeGreaterThan(0);
  });

  test("the Spanish rate card is in Spanish (ES-01)", async ({ page }) => {
    await page.goto("/es/rates");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.locator("h1")).toHaveText(
      "Alcance cerrado. Precio cerrado.",
    );
  });
});

test.describe("discovery booking", () => {
  for (const locale of ["en", "es"] as const) {
    test(`/${locale}/rates: a new-tab link to the discovery call, email beside it`, async ({
      page,
    }) => {
      await page.goto(`/${locale}/rates`);
      const button = page.locator("a[data-booking]");
      await expect(button).toHaveCount(1);
      await expect(button).toHaveAttribute("href", discovery(locale));
      await expect(button).toHaveAttribute("data-booking", "rates");
      await expect(button).toHaveAttribute("target", "_blank");
      await expect(
        button.locator('xpath=../a[starts-with(@href, "mailto:")]'),
      ).toHaveAttribute("href", `mailto:${booking.fallbackEmail}`);
    });
  }

  test("a plain click opens the discovery call in the popup", async ({
    page,
  }) => {
    await setTheme(page, "dark");
    await routeCal(page);
    await page.goto("/en/rates");
    await page.locator("a[data-booking]").click();
    const src = new URL(
      (await page.locator("iframe.cal-embed").getAttribute("src")) ?? "",
    );
    expect(src.origin + src.pathname).toBe(
      `${booking.discovery.en.replace("https://cal.com", "https://app.cal.com")}/embed`,
    );
    expect(src.searchParams.get("metadata[page]")).toBe("rates");
    expect(page.url()).toMatch(/\/en\/rates$/);
  });
});

test.describe("unlisted, not secret (ADR-0008)", () => {
  test("no JSON-LD and no llms.txt entry for the rate card (SEO-02)", async ({
    page,
    request,
  }) => {
    await page.goto("/en/rates");
    await expect(
      page.locator('script[type="application/ld+json"]'),
    ).toHaveCount(0);
    const llms = await request.get("/llms.txt");
    expect(await llms.text()).not.toMatch(/\/rates\b/);
  });

  test("no sitemap lists the rate card", async ({ request }) => {
    const response = await request.get("/sitemap.xml");
    expect(response.ok()).toBe(true);
    expect(await response.text()).not.toMatch(/\/rates\b/);
  });

  test("robots.txt does not block it, so crawlers can read noindex", async ({
    request,
  }) => {
    const response = await request.get("/robots.txt");
    expect(response.ok()).toBe(true);
    expect(await response.text()).not.toMatch(/Disallow:.*\/rates/);
  });

  test("the public pages have no link to the rate card", async ({ page }) => {
    for (const path of ["/en", "/es"]) {
      await page.goto(path);
      await expect(page.locator('a[href*="/rates"]')).toHaveCount(0);
    }
  });
});
