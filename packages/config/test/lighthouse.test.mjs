import { afterEach, describe, expect, it } from "vitest";

import lighthouse from "../lighthouse.cjs";

const { WARMUP_QUERY, createLighthouseConfig, pagesForLocales, runsPerPage } =
  lighthouse;

const pages = [
  { route: "/en" },
  { route: "/en/cv" },
  { route: "/es" },
  { route: "/es/cv" },
  { route: "/status" },
];

describe("runsPerPage", () => {
  it("defaults to three runs", () => {
    expect(runsPerPage(undefined)).toBe(3);
    expect(runsPerPage("")).toBe(3);
  });

  it("accepts a whole number from 1 to 9", () => {
    expect(runsPerPage("1")).toBe(1);
    expect(runsPerPage("5")).toBe(5);
  });

  it("falls back to three for anything else", () => {
    for (const value of ["0", "-1", "1.5", "10", "one"]) {
      expect(runsPerPage(value)).toBe(3);
    }
  });
});

describe("pagesForLocales", () => {
  it("keeps every page when no locale is selected", () => {
    expect(pagesForLocales(pages, ["en", "es"], undefined)).toEqual(pages);
    expect(pagesForLocales(pages, ["en", "es"], " ")).toEqual(pages);
  });

  it("keeps the selected locale and pages outside any locale", () => {
    expect(
      pagesForLocales(pages, ["en", "es"], "en").map((p) => p.route),
    ).toEqual(["/en", "/en/cv", "/status"]);
  });

  it("accepts a comma-separated list", () => {
    expect(pagesForLocales(pages, ["en", "es"], "en, es")).toEqual(pages);
  });

  it("keeps everything when the app declares no locales", () => {
    expect(pagesForLocales(pages, [], "en")).toEqual(pages);
  });
});

describe("createLighthouseConfig", () => {
  const saved = { ...process.env };
  afterEach(() => {
    process.env = { ...saved };
  });

  it("reads runs and locales from the environment", () => {
    process.env.LIGHTHOUSE_RUNS = "1";
    process.env.LIGHTHOUSE_LOCALES = "en";
    const { ci } = createLighthouseConfig({
      appDir: "/nonexistent",
      port: 3000,
      fallbackRoutes: ["/en", "/es"],
      locales: ["en", "es"],
    });
    expect(ci.collect.numberOfRuns).toBe(1);
    expect(ci.collect.url).toEqual([
      `http://localhost:3000/en?${WARMUP_QUERY}`,
      "http://localhost:3000/en",
    ]);
  });

  it("never asserts the warm-up audit", () => {
    process.env.LIGHTHOUSE_RUNS = "1";
    const { ci } = createLighthouseConfig({
      appDir: "/nonexistent",
      port: 3000,
      fallbackRoutes: ["/en", "/en/cv"],
    });
    const [warmup, ...pages] = ci.collect.url;
    const patterns = ci.assert.assertMatrix.map(
      (entry) => new RegExp(entry.matchingUrlPattern),
    );
    expect(patterns.some((pattern) => pattern.test(warmup))).toBe(false);
    for (const url of pages) {
      expect(patterns.some((pattern) => pattern.test(url))).toBe(true);
    }
  });

  it("audits every page three times by default", () => {
    delete process.env.LIGHTHOUSE_RUNS;
    delete process.env.LIGHTHOUSE_LOCALES;
    const { ci } = createLighthouseConfig({
      appDir: "/nonexistent",
      fallbackRoutes: ["/en", "/es"],
      locales: ["en", "es"],
    });
    expect(ci.collect.numberOfRuns).toBe(3);
    // Best of three is asserted, so no warm-up audit is added.
    expect(ci.collect.url).toEqual([
      "http://localhost:3000/en",
      "http://localhost:3000/es",
    ]);
  });

  it("serves opa.so through the root start script by default", () => {
    const { ci } = createLighthouseConfig({ appDir: "/nonexistent" });
    expect(ci.collect.startServerCommand).toBe("pnpm start --port 3000");
  });

  it("asserts the shared category floor by default", () => {
    const { ci } = createLighthouseConfig({ appDir: "/nonexistent" });
    const [{ assertions }] = ci.assert.assertMatrix;
    expect(assertions["categories:performance"][1]).toEqual({ minScore: 0.9 });
    expect(assertions["categories:accessibility"][1]).toEqual({
      minScore: 0.9,
    });
  });

  it("lets an app raise its minimums, never lower them", () => {
    process.env.LIGHTHOUSE_DEVICE = "desktop";
    const { ci } = createLighthouseConfig({
      appDir: "/nonexistent",
      minScores: { performance: 0.95, accessibility: 1, bestPractices: 0.5 },
    });
    const [{ assertions }] = ci.assert.assertMatrix;
    expect(assertions["categories:performance"]).toEqual([
      "error",
      { minScore: 0.95 },
    ]);
    expect(assertions["categories:accessibility"]).toEqual([
      "error",
      { minScore: 1 },
    ]);
    expect(assertions["categories:best-practices"]).toEqual([
      "error",
      { minScore: 0.9 },
    ]);
  });

  it("serves another app with its own start command and port", () => {
    const { ci } = createLighthouseConfig({
      appDir: "/nonexistent",
      port: 3200,
      startCommand: "pnpm --filter consulting start",
    });
    expect(ci.collect.startServerCommand).toBe(
      "pnpm --filter consulting start --port 3200",
    );
    expect(ci.collect.url[0]).toMatch(/^http:\/\/localhost:3200\//);
  });
});
