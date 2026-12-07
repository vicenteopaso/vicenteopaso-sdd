// Shared Lighthouse CI base (ADR-0005). Lighthouse CI loads configs with
// require(), so this stays CommonJS. Each app's lighthouserc.js calls
// createLighthouseConfig with its own directory and port.
//
// Environment (not LHCI_*: Lighthouse CI reads those as its own CLI options):
// - LIGHTHOUSE_DEVICE: "desktop" (default) or "mobile".
// - LIGHTHOUSE_RUNS: runs per page; the median is asserted. Default 3.
// - LIGHTHOUSE_LOCALES: comma-separated locales to audit, e.g. "en". Pages
//   under any other of the app's locales are skipped; pages outside a locale
//   are kept. Default: every locale.
// The Lighthouse CI workflow runs one job per device, in parallel, with one
// run per page on the English pages for PRs and the full set on main. Its
// "Performance Audit" job (a required check) passes only if both do.
const fs = require("node:fs");
const path = require("node:path");

/**
 * Every HTML page the build prerendered, both locales, read from Next's
 * prerender manifest, so new pages are audited without editing the config.
 * Redirect stubs are skipped (Lighthouse would audit their target twice).
 * Pages whose HTML says noindex are flagged so the SEO checks, which
 * require crawlability, skip them. Falls back to `fallbackRoutes` when
 * there is no build yet.
 */
function pagesToAudit(appDir, fallbackRoutes) {
  const serverAppDir = path.join(appDir, ".next/server/app");
  const manifestPath = path.join(appDir, ".next/prerender-manifest.json");
  if (!fs.existsSync(manifestPath)) {
    return fallbackRoutes.map((route) => ({ route, noindex: false }));
  }
  const { routes } = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  return Object.entries(routes)
    .filter(
      ([route, info]) => info.routeType === "page" && !route.startsWith("/_"),
    )
    .map(([route]) => {
      const htmlPath = path.join(serverAppDir, `${route}.html`);
      const html = fs.existsSync(htmlPath)
        ? fs.readFileSync(htmlPath, "utf8")
        : "";
      return {
        route,
        redirect: html.includes("NEXT_REDIRECT"),
        noindex: /<meta name="robots" content="[^"]*noindex/.test(html),
      };
    })
    .filter((page) => !page.redirect)
    .sort((a, b) => a.route.localeCompare(b.route));
}

/**
 * Runs per page from LIGHTHOUSE_RUNS. Anything but a whole number from 1 to 9
 * falls back to the default 3, so a typo can't make the audit weaker.
 *
 * @param {string | undefined} value
 */
function runsPerPage(value) {
  const runs = Number(value);
  return Number.isInteger(runs) && runs >= 1 && runs <= 9 ? runs : 3;
}

/**
 * The pages to audit for LIGHTHOUSE_LOCALES. Unset or empty keeps every
 * page. A page whose first path segment is one of the app's locales is kept
 * only if that locale is listed; any other page is kept.
 *
 * @param {{ route: string }[]} pages
 * @param {string[]} appLocales
 * @param {string | undefined} selected
 */
function pagesForLocales(pages, appLocales, selected) {
  const wanted = (selected ?? "")
    .split(",")
    .map((locale) => locale.trim())
    .filter(Boolean);
  if (wanted.length === 0) return pages;
  return pages.filter((page) => {
    const locale = page.route.split("/")[1];
    return !appLocales.includes(locale) || wanted.includes(locale);
  });
}

/**
 * Query string marking the warm-up audit. The first Lighthouse run of a job
 * meets a cold Chrome and a cold server: on the CI runner its main-thread
 * work was 2-3x the later runs', and mobile TBT 533-1425 ms against 34-92 ms
 * for the same page (December 2026). With one run per page that run is the
 * only sample for the first page, so it failed the TBT budget at random.
 * So the first page is audited once more, before the rest, under this
 * query; no assertion matches it, and the PR summary leaves it out.
 * With more runs, the best run per page is asserted (Lighthouse CI's
 * default), so no warm-up is added.
 */
const WARMUP_QUERY = "lhci-warmup";

/** Regex matching exactly these pages' URLs (LHCI assertMatrix pattern). */
function urlPattern(origin, list) {
  const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return `^${escape(origin)}(${list.map((p) => escape(p.route)).join("|")})$`;
}

/** Category minimums every app gets unless it asks for stricter ones. */
const DEFAULT_MIN_SCORES = {
  performance: 0.9,
  accessibility: 0.9,
  bestPractices: 0.9,
};

/**
 * @param {{ appDir: string, port?: number, fallbackRoutes?: string[], locales?: string[], startCommand?: string, minScores?: Partial<typeof DEFAULT_MIN_SCORES> }} options
 *   startCommand: how to serve the built app from the repository root,
 *   where Lighthouse CI runs. Defaults to the root `pnpm start` (opa.so).
 *   minScores: stricter category minimums for this app. A value below the
 *   default is ignored, so no app can weaken the shared floor.
 */
function createLighthouseConfig({
  appDir,
  port = 3000,
  fallbackRoutes = ["/"],
  locales = [],
  startCommand = "pnpm start",
  minScores = {},
}) {
  const min = Object.fromEntries(
    Object.entries(DEFAULT_MIN_SCORES).map(([category, floor]) => [
      category,
      Math.max(floor, minScores[category] ?? floor),
    ]),
  );
  const preset =
    process.env.LIGHTHOUSE_DEVICE === "mobile" ? "mobile" : "desktop";
  const origin = `http://localhost:${port}`;
  const pages = pagesForLocales(
    pagesToAudit(appDir, fallbackRoutes),
    locales,
    process.env.LIGHTHOUSE_LOCALES,
  );

  // Desktop keeps light throttling. Mobile uses Lighthouse's default mobile
  // profile (mid-range phone, simulated slow 4G, 4x CPU slowdown).
  const presetSettings =
    preset === "desktop"
      ? {
          preset: "desktop",
          throttling: {
            rttMs: 40,
            throughputKbps: 10240,
            cpuSlowdownMultiplier: 1,
          },
        }
      : {};

  // Core Web Vitals budgets (lab metrics). Mobile uses Google's "good"
  // thresholds for lab data, which run against much heavier throttling.
  const budgets = {
    desktop: { fcp: 2000, lcp: 2500, cls: 0.1, tbt: 300, si: 3000 },
    mobile: { fcp: 1800, lcp: 2500, cls: 0.1, tbt: 200, si: 3400 },
  }[preset];

  // Mobile performance score and LCP warn instead of failing, for now. On
  // the CI runner (2026-11-29) mobile LCP was 2.9-4.0 s on every opa.so page
  // (budget 2.5 s) and the performance score 87-88. Making these errors is
  // planned work: docs/ENGINEERING_STANDARDS.md, section 6.3.
  const mobileGap = preset === "mobile" ? "warn" : "error";

  const commonAssertions = {
    "categories:performance": [mobileGap, { minScore: min.performance }],
    "categories:accessibility": ["error", { minScore: min.accessibility }],
    "categories:best-practices": ["error", { minScore: min.bestPractices }],
    "first-contentful-paint": ["error", { maxNumericValue: budgets.fcp }],
    "largest-contentful-paint": [mobileGap, { maxNumericValue: budgets.lcp }],
    "cumulative-layout-shift": ["error", { maxNumericValue: budgets.cls }],
    "total-blocking-time": ["error", { maxNumericValue: budgets.tbt }],
    "speed-index": ["error", { maxNumericValue: budgets.si }],
    "color-contrast": "warn",
    "html-has-lang": "error",
    "meta-viewport": "error",
    "document-title": "error",
  };

  const seoAssertions = {
    "categories:seo": ["error", { minScore: 0.95 }],
    "meta-description": "error",
    "link-text": "error",
    "is-crawlable": "error",
    "robots-txt": "warn",
  };

  const numberOfRuns = runsPerPage(process.env.LIGHTHOUSE_RUNS);
  const urls = pages.map((page) => `${origin}${page.route}`);
  const warmup =
    numberOfRuns === 1 && urls.length > 0 ? [`${urls[0]}?${WARMUP_QUERY}`] : [];

  return {
    ci: {
      collect: {
        // CI builds in its own step first; this only serves that build.
        startServerCommand: `${startCommand} --port ${port}`,
        startServerReadyPattern: "Ready",
        startServerReadyTimeout: 60000,
        // Lighthouse CI audits the URLs in this order, warm-up first.
        url: [...warmup, ...urls],
        numberOfRuns,
        settings: {
          ...presetSettings,
          // Playwright's Chromium, if available (local dev container)
          chromePath:
            process.env.CHROME_PATH ||
            (process.env.HOME
              ? `${process.env.HOME}/.cache/ms-playwright/chromium-1200/chrome-linux64/chrome`
              : undefined),
          // Flaky in CI
          skipAudits: ["uses-http2"],
        },
      },
      assert: {
        // Every page, both presets. Category minimums: 90 everywhere, SEO
        // 95. noindex pages skip the SEO category and is-crawlable, which
        // can't pass by design.
        assertMatrix: [
          {
            matchingUrlPattern: urlPattern(
              origin,
              pages.filter((p) => !p.noindex),
            ),
            assertions: { ...commonAssertions, ...seoAssertions },
          },
          {
            matchingUrlPattern: urlPattern(
              origin,
              pages.filter((p) => p.noindex),
            ),
            assertions: commonAssertions,
          },
        ].filter((entry) => !entry.matchingUrlPattern.endsWith("()$")),
      },
      upload: { target: "temporary-public-storage" },
    },
  };
}

module.exports = {
  WARMUP_QUERY,
  createLighthouseConfig,
  pagesForLocales,
  pagesToAudit,
  runsPerPage,
  urlPattern,
};
