import { defineConfig, devices } from "@playwright/test";

// Cross-site preference test (PREF-01, D-04). Both production builds run
// side by side, and Chromium resolves the CI test hosts to them, so the
// shared cookies use Domain=.opa.test as they use Domain=.opa.so live.
// Build both apps first: `pnpm turbo run test:cross-site` does it.
// A server left over from another run would serve a stale build, so CI never
// reuses one; locally, stop it first (`lsof -ti tcp:3100 | xargs kill`).
const reuseExistingServer = !process.env.CI;

export default defineConfig({
  testDir: "./test",
  timeout: 30_000,
  // Every test opens its own browser context, so no cookie carries over
  // between tests. One worker keeps the load on the two servers low.
  workers: 1,
  reporter: [["html", { outputFolder: "playwright-report" }], ["list"]],
  use: {
    ...devices["Desktop Chrome"],
    extraHTTPHeaders: { "x-vercel-skip-toolbar": "1" },
    launchOptions: {
      args: [
        "--host-resolver-rules=MAP opa.test 127.0.0.1, MAP consulting.opa.test 127.0.0.1",
      ],
    },
  },
  webServer: [
    {
      command: "pnpm --filter opa-so start --port 3100",
      url: "http://localhost:3100/en",
      timeout: 120_000,
      reuseExistingServer,
    },
    {
      command: "pnpm --filter consulting start --port 3200",
      url: "http://localhost:3200/en",
      timeout: 120_000,
      reuseExistingServer,
    },
  ],
});
