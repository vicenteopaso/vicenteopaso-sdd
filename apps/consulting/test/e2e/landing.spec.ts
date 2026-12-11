import { expect, test } from "@playwright/test";

import { content } from "../../content";
import { booking } from "../../content/site";
import { routeCal } from "../support/cal";
import { setContrastHigh, setTheme } from "../support/preferences";

// The landing page (PAGE-01, PAGE-03, PAGE-04) and its booking buttons
// (BOOK-01 to BOOK-06), against the production build.

const home = content("en").home;
const healthCheck = (locale: "en" | "es") =>
  `${booking.healthCheck[locale]}?utm_source=consulting.opa.so&utm_medium=home&utm_content=${locale}`;

test.describe("landing page structure", () => {
  test("one h1, then an h2 per section in the reference's order", async ({
    page,
  }) => {
    await page.goto("/en");
    await expect(page.locator("h1")).toHaveCount(1);
    const h2s = await page.locator("main h2").allTextContents();
    expect(h2s).toEqual([
      home.problem.heading,
      home.practices.heading,
      home.engagements.heading,
      home.process.heading,
      home.trackRecord.heading,
      home.faq.heading,
      `${home.contact.heading.lead}${home.contact.heading.accent}`,
    ]);
  });

  test("every contents and header anchor lands on a section", async ({
    page,
  }) => {
    await page.goto("/en");
    const anchors = page.locator('main nav a[href^="#"], header a[href^="#"]');
    const hrefs = await anchors.evaluateAll((links) =>
      links.map((link) => link.getAttribute("href") ?? ""),
    );
    expect(hrefs.length).toBe(11);
    for (const href of hrefs) {
      await expect(page.locator(href)).toHaveCount(1);
    }

    await page
      .getByRole("navigation", { name: home.contents.navLabel })
      .getByRole("link", { name: /FAQ/ })
      .click();
    await expect(page).toHaveURL(/#faq$/);
    await expect(page.locator("#faq")).toBeInViewport();
  });

  test("the engagements table has real headers and the partner tag", async ({
    page,
  }) => {
    await page.goto("/en");
    const table = page.getByRole("table", { name: home.engagements.heading });
    await expect(table.getByRole("columnheader")).toHaveText([
      home.engagements.columns.engagement,
      home.engagements.columns.duration,
      home.engagements.columns.outcome,
      home.engagements.columns.price,
    ]);
    const ax = table.locator('tr[data-engagement="ax-audit"]');
    await expect(ax.getByRole("rowheader")).toContainText("PARTNER RATE −35%");
    await expect(ax).toContainText("from €3,900");
    await expect(page.locator("#partner-terms li")).toHaveCount(5);
  });

  for (const locale of ["en", "es"] as const) {
    test(`/${locale}#partner-terms opens the terms below the header (CONSULT-16)`, async ({
      page,
    }) => {
      await page.goto(`/${locale}#partner-terms`);
      const terms = page.locator("#partner-terms");
      await expect(terms).toHaveAttribute("open", "");
      await expect(terms.locator("li").first()).toBeVisible();

      const summary = terms.locator("summary");
      await expect(summary).toBeInViewport();
      const headerBottom = await page
        .locator("header")
        .first()
        .evaluate((el) => el.getBoundingClientRect().bottom);
      const summaryTop = await summary.evaluate(
        (el) => el.getBoundingClientRect().top,
      );
      expect(summaryTop).toBeGreaterThanOrEqual(headerBottom);
    });

    test(`/${locale}: the contact block's terms link opens the terms (CONSULT-16)`, async ({
      page,
    }) => {
      await page.goto(`/${locale}`);
      const terms = page.locator("#partner-terms");
      await expect(terms).not.toHaveAttribute("open", "");
      await page.locator('#contact a[href="#partner-terms"]').click();
      await expect(terms).toHaveAttribute("open", "");
      await expect(terms.locator("summary")).toBeInViewport();

      // Closed again by hand, the same link opens it again.
      await terms.locator("summary").click();
      await expect(terms).not.toHaveAttribute("open", "");
      await page.locator('#contact a[href="#partner-terms"]').click();
      await expect(terms).toHaveAttribute("open", "");
    });
  }

  test("nothing scrolls sideways at 360 px (PAGE-04)", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/en");
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });

  test("the Spanish page is in Spanish (ES-01)", async ({ page }) => {
    await page.goto("/es");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.locator("h1")).toHaveText(
      "Ingeniería nativa de IA, gobernada.",
    );
    await expect(page.locator("[lang]")).toHaveCount(1);
  });
});

test.describe("booking buttons", () => {
  for (const locale of ["en", "es"] as const) {
    test(`/${locale}: each is a real new-tab link to the Health Check (BOOK-01, BOOK-02)`, async ({
      page,
    }) => {
      await page.goto(`/${locale}`);
      const buttons = page.locator("a[data-booking]");
      await expect(buttons).toHaveCount(2);
      for (const button of await buttons.all()) {
        await expect(button).toHaveAttribute("href", healthCheck(locale));
        await expect(button).toHaveAttribute("target", "_blank");
        await expect(button).toHaveAttribute("rel", "noopener noreferrer");
      }
    });
  }

  test("the fallback email sits beside each booking button (BOOK-06)", async ({
    page,
  }) => {
    await page.goto("/en");
    for (const button of await page.locator("a[data-booking]").all()) {
      // In the button's own group, or the block that holds that group.
      const email = button.locator(
        'xpath=(../a | ../../a)[starts-with(@href, "mailto:")]',
      );
      await expect(email).toHaveAttribute(
        "href",
        `mailto:${booking.fallbackEmail}`,
      );
    }
  });

  test("nothing loads from Cal.com until the first click; then the popup opens (BOOK-03)", async ({
    page,
  }) => {
    await setTheme(page, "dark");
    const cal = await routeCal(page);
    await page.goto("/en", { waitUntil: "networkidle" });
    expect(cal.requests).toEqual([]);

    await page.locator("a[data-booking]").first().click();
    const frame = page.locator("iframe.cal-embed");
    await expect(frame).toHaveCount(1);
    const src = new URL((await frame.getAttribute("src")) ?? "");
    expect(src.origin + src.pathname).toBe(
      "https://app.cal.com/vicenteopaso/ai-eng-health-check-en/embed",
    );
    expect(src.searchParams.get("theme")).toBe("dark");
    expect(src.searchParams.get("metadata[source]")).toBe("consulting.opa.so");
    expect(src.searchParams.get("metadata[page]")).toBe("home");
    expect(src.searchParams.get("metadata[locale]")).toBe("en");
    expect(page.url()).toMatch(/\/en$/);
    expect(
      cal.requests.filter((url) => url.endsWith("/embed/embed.js")),
    ).toHaveLength(1);

    // A second click reuses the loaded script.
    await page.locator("a[data-booking]").last().click();
    expect(
      cal.requests.filter((url) => url.endsWith("/embed/embed.js")),
    ).toHaveLength(1);
  });

  test("the popup follows the light theme", async ({ page }) => {
    await setTheme(page, "light");
    await routeCal(page);
    await page.goto("/en");
    await page.locator("a[data-booking]").first().click();
    const src = await page.locator("iframe.cal-embed").getAttribute("src");
    expect(new URL(src ?? "").searchParams.get("theme")).toBe("light");
  });

  test("High Contrast keeps the plain link: a new tab, no embed", async ({
    page,
    context,
  }) => {
    await setContrastHigh(page);
    const cal = await routeCal(page);
    await context.route(/^https:\/\/cal\.com\//, (route) =>
      route.fulfill({ contentType: "text/html", body: "<title>Cal</title>" }),
    );
    await page.goto("/en");
    const [tab] = await Promise.all([
      context.waitForEvent("page"),
      page.locator("a[data-booking]").first().click(),
    ]);
    await tab.waitForLoadState();
    expect(tab.url()).toBe(healthCheck("en"));
    await expect(page.locator("iframe.cal-embed")).toHaveCount(0);
    expect(cal.requests.some((url) => url.endsWith("/embed/embed.js"))).toBe(
      false,
    );
  });

  test("if the booking page fails in the popup, the link opens instead", async ({
    page,
  }) => {
    await routeCal(page);
    await page.addInitScript(() => {
      (window as Window & { __calFail?: boolean }).__calFail = true;
    });
    await page.goto("/en");
    await page.locator("a[data-booking]").first().click();
    await page.waitForURL(healthCheck("en"));
  });

  test("if the embed script fails to load, the link opens instead", async ({
    page,
  }) => {
    await routeCal(page, { failScript: true });
    await page.goto("/en");
    await page.locator("a[data-booking]").first().click();
    await page.waitForURL(healthCheck("en"));
  });
});

// The due diligence page (DD-01 to DD-05 in docs/specs/consulting-packages).
test.describe("due diligence page", () => {
  const dd = content("en").dueDiligence;

  test("the landing row leads to it, and it renders its sections", async ({
    page,
  }) => {
    await page.goto("/en");
    await page
      .getByRole("table", { name: home.engagements.heading })
      .getByRole("link", {
        name: content("en").engagementNames["tech-due-diligence"],
      })
      .click();
    await expect(page).toHaveURL(/\/en\/due-diligence$/);
    await expect(page.locator("h1")).toHaveText(
      `${dd.hero.heading.lead}${dd.hero.heading.accent}`,
    );
    await expect(page.locator("main h2")).toHaveText([
      dd.covers.heading,
      dd.outOfScope.heading,
      dd.process.heading,
      dd.price.heading,
      dd.faq.heading,
      `${dd.contact.heading.lead}${dd.contact.heading.accent}`,
    ]);
    await expect(page.locator('[data-price="tech-due-diligence"]')).toHaveText(
      "from €2,500",
    );
  });

  test("is indexed and in the sitemap (DD-01)", async ({ page, request }) => {
    const response = await page.goto("/es/due-diligence");
    expect(response?.headers()["x-robots-tag"]).toBeUndefined();
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("https://consulting.opa.so/es/due-diligence");
  });

  test("its booking buttons open the discovery call (DD-04)", async ({
    page,
  }) => {
    await page.goto("/en/due-diligence");
    const buttons = page.locator('a[data-booking="dueDiligence"]');
    await expect(buttons).toHaveCount(2);
    for (const href of await buttons.evaluateAll((links) =>
      links.map((link) => link.getAttribute("href") ?? ""),
    )) {
      expect(href).toBe(
        `${booking.discovery.en}?utm_source=consulting.opa.so&utm_medium=dueDiligence&utm_content=en`,
      );
    }
  });
});

// Small screens: the header's section links lead back to the landing page
// from every other page; they must not push it wider than the screen.
for (const path of ["/en/due-diligence", "/es/privacy-policy"]) {
  test(`${path} does not scroll sideways at 360 px`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(path);
    const width = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    expect(width).toBe(360);
  });
}
