import { expect, test } from "@playwright/test";

// ROUTE-01, ROUTE-02, ROUTE-04 and SEC-01 against the production build.

test.describe("redirects (ROUTE-01)", () => {
  for (const [from, to] of [
    ["/", "/en"],
    ["/rates", "/en/rates"],
    ["/rates?utm_source=mail&x=1", "/en/rates?utm_source=mail&x=1"],
    ["/due-diligence", "/en/due-diligence"],
  ]) {
    test(`${from} → ${to} with a 307, query kept`, async ({ request }) => {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status()).toBe(307);
      const location = new URL(response.headers().location, "http://x");
      expect(`${location.pathname}${location.search}`).toBe(to);
    });
  }

  test("Accept-Language picks Spanish", async ({ request }) => {
    const response = await request.get("/rates", {
      maxRedirects: 0,
      headers: { "accept-language": "es-ES,es;q=0.9" },
    });
    expect(new URL(response.headers().location, "http://x").pathname).toBe(
      "/es/rates",
    );
  });

  test("the shared language cookie wins over Accept-Language", async ({
    request,
  }) => {
    const response = await request.get("/", {
      maxRedirects: 0,
      headers: { "accept-language": "en", cookie: "opaso-locale=es" },
    });
    expect(new URL(response.headers().location, "http://x").pathname).toBe(
      "/es",
    );
  });
});

test("the browser keeps the fragment through the redirect (ROUTE-02)", async ({
  page,
}) => {
  await page.goto("/rates#terms");
  await expect(page).toHaveURL(/\/en\/rates#terms$/);
});

test.describe("pages", () => {
  for (const path of ["/en", "/es", "/en/rates", "/es/rates"]) {
    test(`${path} renders the shared header, footer and its heading`, async ({
      page,
    }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute(
        "lang",
        path.slice(1, 3),
      );
      await expect(page.locator("header.v3-nav")).toBeVisible();
      await expect(page.locator("footer.v3-footer")).toBeVisible();
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    });
  }

  test("an unknown path under a locale is a localized 404", async ({
    page,
  }) => {
    const response = await page.goto("/es/nope");
    expect(response?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.getByText("Página no encontrada.")).toBeVisible();
  });

  test("the language switch keeps the reader on the same page", async ({
    page,
  }) => {
    await page.goto("/en/rates");
    await page.getByRole("button", { name: /^Switch language:/ }).click();
    await expect(page).toHaveURL(/\/es\/rates$/);
  });
});

test.describe("headers", () => {
  for (const path of ["/en/rates", "/es/rates"]) {
    test(`${path} is noindex, nofollow by header and meta (ROUTE-04)`, async ({
      page,
    }) => {
      const response = await page.goto(path);
      expect(response?.headers()["x-robots-tag"]).toBe("noindex, nofollow");
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        "noindex, nofollow",
      );
    });
  }

  for (const path of ["/en", "/es"]) {
    test(`${path} is indexable`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.headers()["x-robots-tag"]).toBeUndefined();
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    });
  }

  test("every page sends the shared security headers (SEC-01)", async ({
    request,
  }) => {
    for (const path of ["/en", "/en/rates"]) {
      const headers = (await request.get(path)).headers();
      expect(headers["content-security-policy"]).toContain(
        "frame-ancestors 'none'",
      );
      expect(headers["x-frame-options"]).toBe("DENY");
      expect(headers["x-content-type-options"]).toBe("nosniff");
      expect(headers["strict-transport-security"]).toBeTruthy();
    }
  });
});

test.describe("icons", () => {
  test("the favicon is served, so browsers log no 404 for it", async ({
    request,
  }) => {
    const response = await request.get("/favicon.ico");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("image/");
  });

  test("every page links its icons", async ({ page, request }) => {
    for (const path of ["/en", "/es/rates"]) {
      await page.goto(path);
      for (const rel of ["icon", "apple-touch-icon"]) {
        const links = page.locator(`link[rel="${rel}"]`);
        expect(await links.count()).toBeGreaterThan(0);
        for (const href of await links.evaluateAll((all) =>
          all.map((link) => link.getAttribute("href") ?? ""),
        )) {
          expect((await request.get(href)).status()).toBe(200);
        }
      }
    }
  });
});
