import {
  CONTRAST_COOKIE,
  LOCALE_COOKIE,
  THEME_COOKIE,
} from "@opaso/preferences";
import {
  type Browser,
  type BrowserContext,
  expect,
  type Page,
  test,
} from "@playwright/test";

// PREF-01 (D-03, D-04): a theme, High Contrast or language chosen on one
// *.opa.so site renders on the other on its next load. The hosts resolve to
// the local servers (playwright.config.ts); cookies ignore the port, so the
// Domain=.opa.test cookie reaches both, as Domain=.opa.so does live.
const SHARED_DOMAIN = ".opa.test";
const sites = [
  { name: "opa.so", origin: "http://opa.test:3100" },
  { name: "consulting.opa.so", origin: "http://consulting.opa.test:3200" },
] as const;

/**
 * Serves every request from the local servers through Playwright, under the
 * test host's name, with the browser's own headers (cookies included). Two
 * browser rules would otherwise stop the pages from hydrating on plain HTTP:
 *
 * - Both builds send `upgrade-insecure-requests`, which browsers apply on
 *   any host but localhost, so every script would be requested over HTTPS.
 *   It is dropped from the responses here; the apps' routing E2E suites
 *   check the real header.
 * - Chromium blocks requests from a plain-HTTP page to a loopback address
 *   (Local Network Access). Here the browser never reaches loopback itself.
 *
 * No redirects are followed here: the browser follows them, so the page URL
 * shows where the proxy sent it.
 */
async function serveLocally(context: BrowserContext) {
  await context.route(
    /^http:\/\/(consulting\.)?opa\.test:\d+\//,
    async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      const host = url.host;
      url.hostname = "127.0.0.1";
      const response = await route.fetch({
        url: url.href,
        headers: { ...(await request.allHeaders()), host },
        maxRedirects: 0,
      });
      const headers = response.headers();
      const csp = headers["content-security-policy"];
      if (csp) {
        headers["content-security-policy"] = csp
          .split(";")
          .filter(
            (directive) => directive.trim() !== "upgrade-insecure-requests",
          )
          .join(";");
      }
      return route.fulfill({ response, headers });
    },
  );
}

/** A fresh visitor: no cookies, the given OS theme. */
async function newVisitor(
  browser: Browser,
  colorScheme: "light" | "dark",
): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ colorScheme });
  await serveLocally(context);
  return { context, page: await context.newPage() };
}

/** Close a visitor, letting prefetches still in flight end quietly. */
async function done(context: BrowserContext) {
  await context.unrouteAll({ behavior: "ignoreErrors" });
  await context.close();
}

/** Load a page and wait until React has hydrated the header controls. */
async function open(page: Page, url: string) {
  await page.goto(url);
  await page.waitForLoadState("networkidle");
}

async function expectSharedCookie(
  context: BrowserContext,
  name: string,
  value: string,
) {
  await expect
    .poll(async () =>
      (await context.cookies()).find((cookie) => cookie.name === name),
    )
    .toMatchObject({ value, domain: SHARED_DOMAIN });
}

const html = (page: Page) => page.locator("html");
const themeToggle = (page: Page) => page.locator(".v3-nav-theme-btn");

for (const [from, to] of [
  [sites[0], sites[1]],
  [sites[1], sites[0]],
] as const) {
  test.describe(`chosen on ${from.name}, rendered on ${to.name}`, () => {
    test("dark theme", async ({ browser }) => {
      const { context, page } = await newVisitor(browser, "light");
      await open(page, `${from.origin}/en`);
      await themeToggle(page).click();
      await expectSharedCookie(context, THEME_COOKIE, "dark");

      await page.goto(`${to.origin}/en`);
      await expect(html(page)).toHaveClass(/(^|\s)dark(\s|$)/);
      await done(context);
    });

    test("light theme", async ({ browser }) => {
      const { context, page } = await newVisitor(browser, "dark");
      await open(page, `${from.origin}/en`);
      await themeToggle(page).click();
      await expectSharedCookie(context, THEME_COOKIE, "light");

      await page.goto(`${to.origin}/en`);
      await expect(html(page)).toHaveClass(/(^|\s)light(\s|$)/);
      await done(context);
    });

    test("system theme", async ({ browser }) => {
      // On a light OS the toggle goes to dark, then back to "system"
      // (PREF-03), which must follow the OS rather than pin either theme.
      const { context, page } = await newVisitor(browser, "light");
      await open(page, `${from.origin}/en`);
      await themeToggle(page).click();
      await expectSharedCookie(context, THEME_COOKIE, "dark");
      await themeToggle(page).click();
      await expectSharedCookie(context, THEME_COOKIE, "system");

      await page.goto(`${to.origin}/en`);
      await expect(html(page)).not.toHaveClass(/(^|\s)dark(\s|$)/);
      await page.emulateMedia({ colorScheme: "dark" });
      await expect(html(page)).toHaveClass(/(^|\s)dark(\s|$)/);
      await done(context);
    });

    test("High Contrast", async ({ browser }) => {
      const { context, page } = await newVisitor(browser, "light");
      await open(page, `${from.origin}/en`);
      await expect(html(page)).not.toHaveAttribute("data-contrast", "more");
      await page.locator(".v3-contrast-toggle").click();
      await expectSharedCookie(context, CONTRAST_COOKIE, "more");

      await page.goto(`${to.origin}/en`);
      await expect(html(page)).toHaveAttribute("data-contrast", "more");
      await done(context);
    });

    test("language", async ({ browser }) => {
      const { context, page } = await newVisitor(browser, "light");
      await open(page, `${from.origin}/en`);
      await page.getByRole("button", { name: "Switch language: ES" }).click();
      await expect(page).toHaveURL(`${from.origin}/es`);
      await expectSharedCookie(context, LOCALE_COOKIE, "es");

      // The bare root redirects by the stored language (ROUTE-01).
      await page.goto(`${to.origin}/`);
      await expect(page).toHaveURL(`${to.origin}/es`);
      await expect(html(page)).toHaveAttribute("lang", "es");
      await done(context);
    });
  });
}
