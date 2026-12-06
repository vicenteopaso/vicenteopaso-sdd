import { identity, mailto, profileUrls } from "@opaso/identity";
import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";

import { loadCv } from "@/lib/cv";
import { getPersonJsonLd, siteConfig } from "@/lib/seo";

// Static files can't import @opaso/identity, so they are checked against it
// here (spec D-11). Profile API links keep their published spelling (with
// www.), so they are compared as the same profile, not the same string.
const appRoot = path.resolve(__dirname, "../..");

function readJson<T>(...parts: string[]): T {
  return JSON.parse(fs.readFileSync(path.join(appRoot, ...parts), "utf8")) as T;
}

function sameProfile(url: string): string {
  const parsed = new URL(url);
  return `${parsed.host.replace(/^www\./, "")}${parsed.pathname.replace(/\/$/, "")}`;
}

describe("identity data", () => {
  it("is what siteConfig and the Person JSON-LD publish", () => {
    expect(siteConfig.name).toBe(identity.name);
    expect(siteConfig.url).toBe(identity.sites.personal);
    expect(siteConfig.domain).toBe("opa.so");
    const person = getPersonJsonLd("en", loadCv("en"));
    expect(person.sameAs.slice(0, profileUrls.length)).toEqual([
      ...profileUrls,
    ]);
    expect(mailto).toBe(`mailto:${identity.email}`);
  });

  it("matches the static .well-known/mcp.json", () => {
    const mcp = readJson<{
      provider: { name: string; url: string };
      social: { linkedin: string; github: string };
    }>("public", ".well-known", "mcp.json");
    expect(mcp.provider).toEqual({
      name: identity.name,
      url: identity.sites.personal,
    });
    expect(mcp.social.linkedin).toBe(identity.linkedin);
    expect(mcp.social.github).toBe(identity.github);
  });

  it.each(["en", "es"])(
    "matches the Profile API links in content/%s/profile-preferences.json",
    (locale) => {
      const { links } = readJson<{
        links: { website: string; linkedin: string; github: string };
      }>("content", locale, "profile-preferences.json");
      expect(sameProfile(links.website)).toBe(
        sameProfile(identity.sites.personal),
      );
      expect(sameProfile(links.linkedin)).toBe(sameProfile(identity.linkedin));
      expect(sameProfile(links.github)).toBe(sameProfile(identity.github));
    },
  );
});
