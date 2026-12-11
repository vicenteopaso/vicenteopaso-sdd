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

/** Width and height from a PNG's IHDR chunk. */
function pngSize(png: Buffer) {
  expect(png.subarray(1, 4).toString("latin1")).toBe("PNG");
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}

// Each page's share image renders, is a 1200×630 PNG, and the preview
// text is the share copy, not the hero again (CONSULT-17).
for (const [page, path] of [
  ["home", ""],
  ["rates", "/rates"],
  ["dueDiligence", "/due-diligence"],
] as const) {
  for (const locale of ["en", "es"] as const) {
    test(`/${locale}${path}: the Open Graph image is a 1200×630 PNG`, async ({
      page: browser,
      request,
    }) => {
      await browser.goto(`/${locale}${path}`);
      const { social } = content(locale)[page].meta;
      const og = (property: string) =>
        browser
          .locator(`meta[property="${property}"]`)
          .first()
          .getAttribute("content");
      expect(await og("og:title")).toBe(social.title);
      expect(await og("og:description")).toBe(social.description);
      expect(await og("og:locale")).toBe(locale === "en" ? "en_US" : "es_ES");
      expect(await og("og:image:width")).toBe("1200");
      expect(await og("og:image:height")).toBe("630");

      const image = new URL((await og("og:image")) ?? "");
      expect(
        image.pathname.startsWith(`/${locale}${path}/opengraph-image`),
      ).toBe(true);
      const response = await request.get(image.pathname + image.search);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toBe("image/png");
      expect(pngSize(await response.body())).toEqual({
        width: 1200,
        height: 630,
      });
    });
  }
}

test("llms.txt is plain text built from the landing page", async ({
  request,
}) => {
  const response = await request.get("/llms.txt");
  expect(response.headers()["content-type"]).toMatch(/^text\/plain/);
  expect(await response.text()).toContain(content("en").home.meta.description);
});
