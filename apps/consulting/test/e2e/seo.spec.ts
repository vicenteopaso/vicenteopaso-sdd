import { expect, test } from "@playwright/test";

import { content } from "../../content";

// Metadata, structured data and the crawler files (SEO-01 to SEO-03,
// ROUTE-03, ROUTE-05), against the production build.

for (const locale of ["en", "es"] as const) {
  test(`/${locale}: canonical, hreflang, Open Graph and JSON-LD`, async ({
    page,
    request,
  }) => {
    await page.goto(`/${locale}`);
    const { meta } = content(locale).home;
    await expect(page).toHaveTitle(meta.title);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `https://consulting.opa.so/${locale}`,
    );
    await expect(
      page.locator('link[rel="alternate"][hreflang="x-default"]'),
    ).toHaveAttribute("href", "https://consulting.opa.so/en");

    const image = await page
      .locator('meta[property="og:image"]')
      .getAttribute("content");
    expect(image).toMatch(
      locale === "en"
        ? /^https:\/\/consulting\.opa\.so\/en\/opengraph-image/
        : /^https:\/\/consulting\.opa\.so\/es\/opengraph-image/,
    );
    const png = await request.get(new URL(image ?? "").pathname);
    expect(png.headers()["content-type"]).toBe("image/png");

    const jsonLd = JSON.parse(
      (await page
        .locator('script[type="application/ld+json"]')
        .textContent()) ?? "",
    );
    expect(jsonLd).toMatchObject({
      "@type": "ProfessionalService",
      url: `https://consulting.opa.so/${locale}`,
    });
  });
}

test("llms.txt is plain text built from the landing page", async ({
  request,
}) => {
  const response = await request.get("/llms.txt");
  expect(response.headers()["content-type"]).toMatch(/^text\/plain/);
  expect(await response.text()).toContain(content("en").home.meta.description);
});
