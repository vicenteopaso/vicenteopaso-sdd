/**
 * @vitest-environment-options {"url": "https://consulting.opa.so/en"}
 */
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  isLocalHost,
  SpeedInsightsWrapper,
} from "@/app/components/SpeedInsightsWrapper";

vi.mock("@vercel/speed-insights/next", () => ({
  SpeedInsights: () => <div data-testid="speed-insights" />,
}));

function browser(userAgent: string, webdriver: boolean) {
  vi.spyOn(window.navigator, "userAgent", "get").mockReturnValue(userAgent);
  Object.defineProperty(window.navigator, "webdriver", {
    value: webdriver,
    configurable: true,
  });
}

describe("SpeedInsightsWrapper", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    delete (window as Window & { __PLAYWRIGHT__?: boolean }).__PLAYWRIGHT__;
  });

  it("renders Speed Insights for a real visitor", async () => {
    browser("Mozilla/5.0 (Macintosh) Chrome/140.0", false);
    render(<SpeedInsightsWrapper />);
    expect(await screen.findByTestId("speed-insights")).toBeInTheDocument();
  });

  it.each([
    ["headless Chrome", "Mozilla/5.0 HeadlessChrome/140.0", false],
    ["WebDriver", "Mozilla/5.0 Chrome/140.0", true],
  ])("renders nothing in %s", (_, userAgent, webdriver) => {
    browser(userAgent, webdriver);
    render(<SpeedInsightsWrapper />);
    expect(screen.queryByTestId("speed-insights")).not.toBeInTheDocument();
  });

  it("treats a local server as no place to load it", () => {
    expect(isLocalHost("localhost")).toBe(true);
    expect(isLocalHost("127.0.0.1")).toBe(true);
    expect(isLocalHost("consulting.opa.so")).toBe(false);
  });

  it("renders nothing when Playwright marks the window", () => {
    browser("Mozilla/5.0 Chrome/140.0", false);
    (window as Window & { __PLAYWRIGHT__?: boolean }).__PLAYWRIGHT__ = true;
    render(<SpeedInsightsWrapper />);
    expect(screen.queryByTestId("speed-insights")).not.toBeInTheDocument();
  });
});
