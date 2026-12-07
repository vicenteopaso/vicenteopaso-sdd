"use client";

import { SpeedInsights } from "@vercel/speed-insights/next";
import { useEffect, useState } from "react";

/** A local server, which has no /_vercel/* routes: the script would 404. */
export function isLocalHost(hostname: string): boolean {
  return ["localhost", "127.0.0.1", "[::1]"].includes(hostname);
}

/** True in Playwright, Lighthouse and other automated browsers, or locally. */
function isAutomatedBrowser(): boolean {
  const { navigator, location } = window;
  return (
    isLocalHost(location.hostname) ||
    navigator.webdriver === true ||
    (window as Window & { __PLAYWRIGHT__?: boolean }).__PLAYWRIGHT__ === true ||
    /HeadlessChrome/.test(navigator.userAgent)
  );
}

/**
 * Vercel Speed Insights (real-user Core Web Vitals), as on opa.so. Not
 * rendered in automated browsers, so CI runs don't count as visitors. In
 * production it loads from and reports to the same origin (/_vercel/*), so
 * the CSP needs no extra origin.
 */
export function SpeedInsightsWrapper() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(!isAutomatedBrowser());
  }, []);

  return enabled ? <SpeedInsights /> : null;
}
