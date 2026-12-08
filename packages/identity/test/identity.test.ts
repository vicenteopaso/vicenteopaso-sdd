import { identity, mailto, profileUrls } from "../src/index";

describe("identity", () => {
  it("holds the values opa.so publishes today", () => {
    expect(identity).toEqual({
      name: "Vicente Opaso",
      location: "Benalmádena, Málaga",
      email: "vicente@opa.so",
      linkedin: "https://linkedin.com/in/vicenteopaso",
      github: "https://github.com/vicenteopaso",
      sites: {
        personal: "https://opa.so",
        consulting: "https://consulting.opa.so",
      },
    });
  });

  it("uses https URLs with no trailing slash", () => {
    for (const url of [
      identity.linkedin,
      identity.github,
      ...Object.values(identity.sites),
    ]) {
      expect(new URL(url).protocol).toBe("https:");
      expect(url.endsWith("/")).toBe(false);
    }
  });

  it("builds the mailto link and the profile list from the same values", () => {
    expect(mailto).toBe("mailto:vicente@opa.so");
    expect(profileUrls).toEqual([identity.linkedin, identity.github]);
  });
});
