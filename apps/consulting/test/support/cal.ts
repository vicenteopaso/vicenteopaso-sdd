import type { Page, Request } from "@playwright/test";

/**
 * A stand-in for Cal.com's embed script, so E2E never depends on Cal.com
 * being up. It reads the same `window.Cal.q` queue as the real script
 * (checked against https://app.cal.com/embed/embed.js, ADR-0009) and acts
 * out the instructions lib/cal.ts sends: init, on, modal, closeModal. Like
 * the real script, it frames the booking page from app.cal.com.
 * `window.__calFail = true` makes the next modal report linkFailed.
 */
const FAKE_EMBED = `(() => {
  const Cal = window.Cal;
  const handlers = {};
  const run = ([action, options]) => {
    if (action === "init") return;
    else if (action === "on") (handlers[options.action] ||= []).push(options.callback);
    else if (action === "closeModal") document.querySelectorAll("iframe.cal-embed").forEach((f) => f.remove());
    else if (action === "modal") {
      if (window.__calFail) {
        (handlers.linkFailed || []).forEach((cb) => cb(new CustomEvent("linkFailed", { detail: { data: { code: "404" } } })));
        return;
      }
      const url = new URL("https://app.cal.com/" + options.calLink + "/embed");
      for (const [key, value] of Object.entries(options.config)) url.searchParams.set(key, value);
      url.searchParams.set("embed", "true");
      const frame = document.createElement("iframe");
      frame.className = "cal-embed";
      frame.title = "Book a call";
      frame.src = url.toString();
      document.body.append(frame);
    }
  };
  Cal.q.forEach(run);
  Cal.q.push = (instruction) => { run(instruction); return Cal.q.length; };
})();`;

export interface CalTraffic {
  /** Every request to a Cal.com origin, in order. */
  requests: string[];
}

/**
 * Serve the stand-in embed and a blank booking page, and record every
 * request to Cal.com. With `failScript`, the embed script fails to load.
 */
export async function routeCal(
  page: Page,
  { failScript = false } = {},
): Promise<CalTraffic> {
  const traffic: CalTraffic = { requests: [] };
  page.on("request", (request: Request) => {
    const { hostname } = new URL(request.url());
    if (hostname === "cal.com" || hostname.endsWith(".cal.com")) {
      traffic.requests.push(request.url());
    }
  });
  // Playwright tries the route added last first: the script's route wins.
  await page.route(/^https:\/\/(app\.)?cal\.com\//, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<!doctype html><title>Cal.com</title>",
    }),
  );
  await page.route("https://app.cal.com/embed/embed.js", (route) =>
    failScript
      ? route.abort()
      : route.fulfill({ contentType: "text/javascript", body: FAKE_EMBED }),
  );
  return traffic;
}
