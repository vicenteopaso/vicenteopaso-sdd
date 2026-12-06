// Shared Playwright base (ADR-0005). Each app gets its own default port so
// both can run side by side; everything else is what opa.so used before
// the monorepo conversion.
import { defineConfig } from "@playwright/test";

/**
 * @param {{ defaultPort: number }} options
 */
export function createPlaywrightConfig({ defaultPort }) {
  const port = Number(
    process.env.PLAYWRIGHT_PORT ?? process.env.PORT ?? defaultPort,
  );
  // localhost, so the origin matches what Next.js expects in development.
  const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://localhost:${port}`;
  // CI builds in its own step first; locally the suite builds before serving.
  const command =
    process.env.PLAYWRIGHT_WEB_SERVER_COMMAND ??
    (process.env.CI
      ? `pnpm start --port ${port}`
      : `pnpm build && pnpm start --port ${port}`);

  return defineConfig({
    // Only Playwright files; Vitest owns test/unit.
    testMatch: /.*\.(spec|test)\.(ts|tsx)$/,
    testDir: "./test",
    testIgnore: ["**/test/unit/**"],
    timeout: 30000,
    use: {
      baseURL,
      // Disables the Vercel Toolbar (not Speed Insights, which the app
      // suppresses at runtime).
      extraHTTPHeaders: { "x-vercel-skip-toolbar": "1" },
    },
    expect: {
      // Under full local parallelism the stability wait before a screenshot
      // can exceed the 5 s default from CPU contention alone.
      timeout: 10_000,
      toHaveScreenshot: {
        maxDiffPixels: 200,
        threshold: 0.5,
        animations: "disabled",
      },
    },
    reporter: [["html", { outputFolder: "playwright-report" }], ["list"]],
    webServer: process.env.PLAYWRIGHT_SKIP_WEB_SERVER
      ? undefined
      : {
          command,
          url: baseURL,
          // Next.js cold start before the visual tests
          timeout: 300_000,
          reuseExistingServer: true,
        },
  });
}
