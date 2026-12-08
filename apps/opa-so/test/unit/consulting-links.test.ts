// @vitest-environment node
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";

import { identity } from "@opaso/identity";
import { describe, expect, it } from "vitest";

import { consultingUrl } from "../../lib/consulting";
import {
  CONSULTING_ORIGIN,
  consultingRedirects,
} from "../../lib/consulting-redirects.mjs";
import { config as proxyConfig } from "../../proxy";

const read = (file: string) =>
  readFileSync(path.join(process.cwd(), file), "utf8");
const sha256 = (text: string) =>
  createHash("sha256").update(text, "utf8").digest("hex");

describe("links to the consulting site (OPA-02, D-12)", () => {
  it.each([
    ["en", "nav"],
    ["es", "section"],
    ["en", "footer"],
  ] as const)(
    "%s, %s: the locale's page, tagged with source and medium",
    (locale, place) => {
      expect(consultingUrl(locale, place)).toBe(
        `https://consulting.opa.so/${locale}?utm_source=opa.so&utm_medium=${place}`,
      );
    },
  );
});

describe("/consulting redirects (OPA-01)", () => {
  it("point at the consulting site from @opaso/identity", () => {
    expect(CONSULTING_ORIGIN).toBe(identity.sites.consulting);
  });

  it("are permanent (308) and cover every /consulting path", () => {
    expect(consultingRedirects).toEqual([
      {
        source: "/consulting",
        destination: "https://consulting.opa.so",
        permanent: true,
      },
      {
        source: "/consulting/:path*",
        destination: "https://consulting.opa.so/:path*",
        permanent: true,
      },
      {
        source: "/:lang(en|es)/consulting",
        destination: "https://consulting.opa.so/:lang",
        permanent: true,
      },
      {
        source: "/:lang(en|es)/consulting/:path*",
        destination: "https://consulting.opa.so/:lang/:path*",
        permanent: true,
      },
    ]);
  });

  it("are config redirects, so the proxy matcher needs no entry (T9.7)", () => {
    // Next.js runs config redirects before the proxy; the matcher still
    // matches these paths, but the proxy never sees them.
    // eslint-disable-next-line security/detect-non-literal-regexp -- static source from proxy config
    const matcher = new RegExp(`^${proxyConfig.matcher[0]}$`);
    expect(matcher.test("/en/consulting")).toBe(true);
    expect(read("next.config.mjs")).toContain("return consultingRedirects;");
  });
});

describe("agent context (OPA-03)", () => {
  it("llms.txt and llms-full.txt name the consulting site", () => {
    expect(read("public/llms.txt")).toContain("https://consulting.opa.so/en");
    // The consulting site's MCP server (MCP-05).
    expect(read("public/llms.txt")).toContain("https://consulting.opa.so/mcp");
    expect(read("public/llms-full.txt")).toContain(
      "https://consulting.opa.so/mcp",
    );
    expect(read("public/llms-full.txt")).toContain(
      "Consulting: https://consulting.opa.so",
    );
  });
});

describe("new copy in both languages (OPA-04)", () => {
  const keys = [
    "nav.consulting",
    "footer.consulting",
    "focus.consulting",
    "focus.consultingLink",
  ];
  const en = JSON.parse(read("i18n/en/ui.json")) as Record<string, string>;
  const es = JSON.parse(read("i18n/es/ui.json")) as Record<string, string>;
  const metadata = JSON.parse(read("i18n/es/.ui-metadata.json")) as Record<
    string,
    string
  >;

  it.each(keys)("%s has hand-written Spanish DeepL will keep", (key) => {
    expect(en[key]).toBeTruthy();
    expect(es[key]).toBeTruthy();
    // The hash of the English source marks the Spanish as up to date.
    expect(metadata[key]).toBe(sha256(en[key]));
  });
});

describe("cookie and privacy policies (OPA-05)", () => {
  // Shared with consulting.opa.so through @opaso/legal.
  const legal = (file: string) => read(`../../packages/legal/content/${file}`);
  const contentMetadata = JSON.parse(
    legal("es/.translation-metadata.json"),
  ) as Record<string, string>;

  it.each(["cookie-policy.md", "privacy-policy.md"])(
    "%s names both sites and Cal.com, in both languages",
    (file) => {
      for (const locale of ["en", "es"]) {
        const text = legal(`${locale}/${file}`);
        expect(text).toContain("opa.so");
        expect(text).toContain("consulting.opa.so");
        expect(text).toContain("Cal.com");
        expect(text).toContain("https://cal.com/privacy");
      }
      // The Spanish is hand-written; DeepL keeps it while the hash matches.
      expect(contentMetadata[file]).toBe(sha256(legal(`en/${file}`)));
    },
  );
});
