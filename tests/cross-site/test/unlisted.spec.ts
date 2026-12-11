import { expect, test } from "@playwright/test";

// The rate card is unlisted, not secret (ROUTE-04, ADR-0008): no public page
// on either site links to it. This crawls every page reachable from both
// home pages, following links between the two sites, and fails on any link
// to a /rates path. The live origins in the pages map to the local servers.
const origins = new Map([
  ["https://opa.so", "http://localhost:3100"],
  ["https://consulting.opa.so", "http://localhost:3200"],
  ["http://localhost:3100", "http://localhost:3100"],
  ["http://localhost:3200", "http://localhost:3200"],
]);
const START = [
  "http://localhost:3100/en",
  "http://localhost:3100/es",
  "http://localhost:3200/en",
  "http://localhost:3200/es",
];
// A ceiling, so a link loop or a generated page list cannot hang the run.
const MAX_PAGES = 300;

/** The local URL for a link, or null when it leaves both sites. */
function localUrl(href: string, base: string): string | null {
  let url: URL;
  try {
    url = new URL(href.replaceAll("&amp;", "&"), base);
  } catch {
    // Not a URL (for example a malformed href): nothing to follow.
    return null;
  }
  const origin = origins.get(url.origin);
  if (!origin) return null;
  return `${origin}${url.pathname}`;
}

test("no public page on either site links to the rate card", async ({
  request,
}) => {
  test.setTimeout(120_000);
  const seen = new Set<string>(START);
  const queue = [...START];
  const offenders: string[] = [];

  while (queue.length > 0 && seen.size <= MAX_PAGES) {
    const page = queue.shift() as string;
    const response = await request.get(page);
    const type = response.headers()["content-type"] ?? "";
    if (!response.ok() || !type.includes("text/html")) continue;
    const html = await response.text();

    for (const [, href] of html.matchAll(/href="([^"]*)"/g)) {
      const target = localUrl(href, page);
      if (!target) continue;
      const { pathname } = new URL(target);
      if (/\/rates(\/|$)/.test(pathname)) {
        offenders.push(`${page} → ${href}`);
        continue;
      }
      // Pages only: skip assets the HTML links to.
      if (/\.[a-z0-9]+$/i.test(pathname) || pathname.startsWith("/_next/")) {
        continue;
      }
      if (!seen.has(target)) {
        seen.add(target);
        queue.push(target);
      }
    }
  }

  expect(offenders).toEqual([]);
  // The crawl reached past opa.so's home pages. consulting.opa.so's public
  // pages are its two home pages, the due diligence page (DD-01) and the four
  // legal pages in each language (OPA-05), plus "/" (the privacy policy links
  // the bare origin, which redirects to a home page).
  const crawled = [...seen];
  expect(crawled.filter((url) => url.includes(":3100")).length).toBeGreaterThan(
    2,
  );
  const pages = [
    "due-diligence",
    "privacy-policy",
    "cookie-policy",
    "accessibility",
    "technical-governance",
  ];
  expect(crawled.filter((url) => url.includes(":3200")).sort()).toEqual(
    [
      "http://localhost:3200/",
      ...["en", "es"].flatMap((locale) => [
        `http://localhost:3200/${locale}`,
        ...pages.map((slug) => `http://localhost:3200/${locale}/${slug}`),
      ]),
    ].sort(),
  );
});
