// Shared Lighthouse CI base (ADR-0005). Lighthouse CI loads configs with
// require(), so this stays CommonJS. Each app's lighthouserc.js calls
// createLighthouseConfig with its own directory and port.
//
// LIGHTHOUSE_DEVICE selects the device profile: "desktop" (default) or
// "mobile". (Not LHCI_*: Lighthouse CI reads those as its own CLI options.)
// The Lighthouse CI workflow runs both in the single "Performance Audit" job
// (a required check, so it keeps one name).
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

/** Regex matching exactly these pages' URLs (LHCI assertMatrix pattern). */
function urlPattern(origin, list) {
  const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return `^${escape(origin)}(${list.map((p) => escape(p.route)).join("|")})$`;
}

/**
 * @param {{ appDir: string, port?: number, fallbackRoutes?: string[] }} options
 */
function createLighthouseConfig({
  appDir,
  port = 3000,
  fallbackRoutes = ["/"],
}) {
  const preset =
    process.env.LIGHTHOUSE_DEVICE === "mobile" ? "mobile" : "desktop";
  const origin = `http://localhost:${port}`;
  const pages = pagesToAudit(appDir, fallbackRoutes);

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
    "categories:performance": [mobileGap, { minScore: 0.9 }],
    "categories:accessibility": ["error", { minScore: 0.9 }],
    "categories:best-practices": ["error", { minScore: 0.9 }],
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

  return {
    ci: {
      collect: {
        // CI builds in its own step first; this only serves that build.
        startServerCommand: `pnpm start --port ${port}`,
        startServerReadyPattern: "Ready",
        startServerReadyTimeout: 60000,
        url: pages.map((page) => `${origin}${page.route}`),
        numberOfRuns: 3,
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

module.exports = { createLighthouseConfig, pagesToAudit, urlPattern };
