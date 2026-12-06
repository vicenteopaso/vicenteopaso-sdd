import { type APIResponse, expect, test } from "@playwright/test";

// Response regression checks for the monorepo conversion
// (docs/specs/consulting-opa-so, spec §7.1, INV-04): status codes, redirects,
// security headers and the machine-readable endpoints must not change by
// accident. Run against a production build (`next start`), where
// next.config.mjs applies the security headers.
//
// Snapshots are platform-independent, so they live in one file per check.
// Update them with `pnpm test:e2e --update-snapshots` only for an intended
// change, and say so in the PR.

// Headers that change per request, per build or per host.
const VOLATILE_HEADERS = new Set([
  "age",
  "connection",
  "content-length",
  "date",
  "etag",
  "keep-alive",
  "last-modified",
  "transfer-encoding",
  "x-nextjs-cache",
  "x-nextjs-prerender",
  "x-nextjs-stale-time",
]);

function stableHeaders(response: APIResponse): Record<string, string> {
  return Object.fromEntries(
    Object.entries(response.headers())
      .filter(
        ([name]) => !VOLATILE_HEADERS.has(name) && !name.startsWith("x-vercel"),
      )
      // Redirect targets are absolute; drop the test server's origin.
      .map(([name, value]) => [
        name,
        name === "location" ? value.replace(/^https?:\/\/[^/]+/, "") : value,
      ])
      .sort(([a], [b]) => a.localeCompare(b)),
  );
}

// Values derived from the build date, which would fail the check every year.
function stableBody(body: string): string {
  return body.replace(
    /"years_experience":\s*\d+/g,
    '"years_experience":"<years>"',
  );
}

function snapshot(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

// Response snapshots are the same on every OS, so drop the platform suffix.
function platformIndependentSnapshots(): void {
  test.info().snapshotSuffix = "";
}

// Pages and redirects: status and headers only. HTML bodies carry build ids.
const headerChecks = [
  { name: "root-redirect", path: "/" },
  { name: "unprefixed-cv-redirect", path: "/cv?ref=test" },
  { name: "home-en", path: "/en" },
  { name: "home-es", path: "/es" },
  { name: "cv-en", path: "/en/cv" },
  { name: "not-found", path: "/en/this-page-does-not-exist" },
  { name: "bot-probe", path: "/wp-admin" },
  { name: "profile-api-redirect", path: "/api/profile" },
] as const;

for (const check of headerChecks) {
  test(`headers: ${check.path}`, async ({ request }) => {
    platformIndependentSnapshots();
    const response = await request.get(check.path, {
      maxRedirects: 0,
      headers: { "accept-language": "en" },
    });
    expect(
      snapshot({ status: response.status(), headers: stableHeaders(response) }),
    ).toMatchSnapshot(`${check.name}.json`);
  });
}

// Machine-readable endpoints: status, headers and body.
const bodyChecks = [
  { name: "sitemap", path: "/sitemap.xml" },
  { name: "robots", path: "/robots.txt" },
  { name: "llms", path: "/llms.txt" },
  { name: "mcp-json", path: "/.well-known/mcp.json" },
  { name: "profile-api-en", path: "/api/profile/en" },
  { name: "profile-api-es", path: "/api/profile/es" },
  { name: "content-api-about-en", path: "/api/content/en/about" },
] as const;

for (const check of bodyChecks) {
  test(`body: ${check.path}`, async ({ request }) => {
    platformIndependentSnapshots();
    const response = await request.get(check.path, { maxRedirects: 0 });
    expect(
      snapshot({ status: response.status(), headers: stableHeaders(response) }),
    ).toMatchSnapshot(`${check.name}.headers.json`);
    expect(stableBody(await response.text())).toMatchSnapshot(
      `${check.name}.body.txt`,
    );
  });
}
