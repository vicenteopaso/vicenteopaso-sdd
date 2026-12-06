import { CookieJar, JSDOM } from "jsdom";

import { preferencesInitScript } from "../src";

// Runs the real inline script in jsdom documents at real host names, with
// tough-cookie's Domain and Secure rules (PREF-01, PREF-02, D-02 to D-04).

interface PageOptions {
  url?: string;
  jar?: CookieJar;
  storage?: Record<string, string>;
  prefersMoreContrast?: boolean;
  blockStorage?: boolean;
  blockCookies?: boolean;
}

function load({
  url = "https://opa.so/en",
  jar = new CookieJar(),
  storage = {},
  prefersMoreContrast = false,
  blockStorage = false,
  blockCookies = false,
}: PageOptions = {}) {
  const dom = new JSDOM("<!doctype html><html><head></head></html>", {
    url,
    cookieJar: jar,
    runScripts: "outside-only",
  });
  const { window } = dom;
  for (const [key, value] of Object.entries(storage)) {
    window.localStorage.setItem(key, value);
  }
  window.matchMedia = ((query: string) => ({
    matches: query === "(prefers-contrast: more)" && prefersMoreContrast,
  })) as unknown as typeof window.matchMedia;
  if (blockStorage) {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("blocked", "SecurityError");
      },
    });
  }
  if (blockCookies) {
    Object.defineProperty(window.document, "cookie", {
      get: () => "",
      set: () => undefined,
    });
  }
  window.eval(preferencesInitScript);
  return {
    window,
    jar,
    html: window.document.documentElement,
    storage: blockStorage ? null : window.localStorage,
    cookies: () => window.document.cookie,
  };
}

function cookieAttributes(jar: CookieJar, url: string, name: string) {
  const cookie = jar.getCookiesSync(url).find((c) => c.key === name);
  if (!cookie) return null;
  return {
    value: cookie.value,
    domain: cookie.domain,
    hostOnly: cookie.hostOnly,
    path: cookie.path,
    secure: cookie.secure,
    sameSite: cookie.sameSite,
    maxAge: cookie.maxAge,
  };
}

describe("migration (PREF-02, D-02)", () => {
  it("copies every old value to the shared cookies, then removes the old copies", () => {
    const jar = new CookieJar();
    jar.setCookieSync("preferred-locale=es; Path=/", "https://opa.so/");
    const page = load({
      jar,
      storage: { theme: "dark", contrast: "more", "preferred-locale": "en" },
    });

    expect(cookieAttributes(jar, "https://opa.so/", "opaso-theme")?.value).toBe(
      "dark",
    );
    expect(
      cookieAttributes(jar, "https://opa.so/", "opaso-contrast")?.value,
    ).toBe("more");
    // The host-only cookie is what the proxy read, so it wins over storage.
    expect(
      cookieAttributes(jar, "https://opa.so/", "opaso-locale")?.value,
    ).toBe("es");

    expect(page.storage?.getItem("contrast")).toBeNull();
    expect(page.storage?.getItem("preferred-locale")).toBeNull();
    expect(
      cookieAttributes(jar, "https://opa.so/", "preferred-locale"),
    ).toBeNull();
    // next-themes' per-site copy stays (D-02).
    expect(page.storage?.getItem("theme")).toBe("dark");
  });

  it.each([
    ["theme", "light", "opaso-theme"],
    ["theme", "system", "opaso-theme"],
    ["contrast", "default", "opaso-contrast"],
    ["preferred-locale", "es", "opaso-locale"],
  ])("migrates localStorage %s=%s alone", (key, value, cookie) => {
    const page = load({ storage: { [key]: value } });
    expect(cookieAttributes(page.jar, "https://opa.so/", cookie)?.value).toBe(
      value,
    );
  });

  it("migrates the host-only preferred-locale cookie alone", () => {
    const jar = new CookieJar();
    jar.setCookieSync("preferred-locale=es; Path=/", "https://opa.so/");
    load({ jar });
    expect(
      cookieAttributes(jar, "https://opa.so/", "opaso-locale")?.value,
    ).toBe("es");
    expect(
      cookieAttributes(jar, "https://opa.so/", "preferred-locale"),
    ).toBeNull();
  });

  it("lets an existing shared cookie win over old values", () => {
    const jar = new CookieJar();
    jar.setCookieSync(
      "opaso-theme=light; Domain=.opa.so; Path=/; Secure",
      "https://opa.so/",
    );
    jar.setCookieSync(
      "opaso-contrast=default; Domain=.opa.so; Path=/; Secure",
      "https://opa.so/",
    );
    jar.setCookieSync(
      "opaso-locale=en; Domain=.opa.so; Path=/; Secure",
      "https://opa.so/",
    );
    jar.setCookieSync("preferred-locale=es; Path=/", "https://opa.so/");
    const page = load({
      jar,
      storage: { theme: "dark", contrast: "more", "preferred-locale": "es" },
      prefersMoreContrast: true,
    });

    expect(page.storage?.getItem("theme")).toBe("light");
    expect(page.html.hasAttribute("data-contrast")).toBe(false);
    expect(
      cookieAttributes(jar, "https://opa.so/", "opaso-locale")?.value,
    ).toBe("en");
    expect(page.storage?.getItem("contrast")).toBeNull();
    expect(page.storage?.getItem("preferred-locale")).toBeNull();
    expect(
      cookieAttributes(jar, "https://opa.so/", "preferred-locale"),
    ).toBeNull();
  });

  it("ignores old values it does not recognise", () => {
    const page = load({
      storage: { theme: "sepia", contrast: "max", "preferred-locale": "fr" },
    });
    expect(page.cookies()).toBe("");
    expect(page.storage?.getItem("contrast")).toBe("max");
  });

  it("is a no-op on a first visit", () => {
    const page = load();
    expect(page.cookies()).toBe("");
    expect(page.storage?.length).toBe(0);
    expect(page.html.hasAttribute("data-contrast")).toBe(false);
  });
});

describe("cookie attributes per host (D-04)", () => {
  it.each([
    ["https://opa.so/en", ".opa.so"],
    ["https://consulting.opa.so/en", ".opa.so"],
  ])("%s writes Domain=%s, Secure, SameSite=Lax, one year", (url, domain) => {
    const page = load({ url, storage: { contrast: "more" } });
    expect(cookieAttributes(page.jar, url, "opaso-contrast")).toEqual({
      value: "more",
      domain: domain.slice(1),
      hostOnly: false,
      path: "/",
      secure: true,
      sameSite: "lax",
      maxAge: 31536000,
    });
  });

  it("uses .opa.test on the CI test hosts, Secure only over HTTPS", () => {
    const page = load({
      url: "http://consulting.opa.test/en",
      storage: { contrast: "more" },
    });
    expect(
      cookieAttributes(page.jar, "http://opa.test/", "opaso-contrast"),
    ).toMatchObject({ domain: "opa.test", hostOnly: false, secure: false });
  });

  it.each([
    ["https://opa-so-abc.vercel.app/en", true],
    ["http://localhost:3000/en", false],
  ])("is host-only on %s (Secure: %s)", (url, secure) => {
    const page = load({ url, storage: { contrast: "more" } });
    expect(cookieAttributes(page.jar, url, "opaso-contrast")).toMatchObject({
      hostOnly: true,
      secure,
    });
  });

  it("never matches a look-alike host", () => {
    const page = load({
      url: "https://notopa.so/en",
      storage: { contrast: "more" },
    });
    expect(
      cookieAttributes(page.jar, "https://notopa.so/", "opaso-contrast"),
    ).toMatchObject({ hostOnly: true });
  });
});

describe("one preference across both sites (PREF-01, D-03)", () => {
  it("applies a choice made on opa.so on consulting.opa.so, and back", () => {
    const jar = new CookieJar();
    jar.setCookieSync(
      "opaso-theme=dark; Domain=.opa.so; Path=/; Secure",
      "https://opa.so/",
    );
    jar.setCookieSync(
      "opaso-contrast=more; Domain=.opa.so; Path=/; Secure",
      "https://opa.so/",
    );
    const consulting = load({
      url: "https://consulting.opa.so/en",
      jar,
      storage: { theme: "light" },
    });
    expect(consulting.storage?.getItem("theme")).toBe("dark");
    expect(consulting.html.getAttribute("data-contrast")).toBe("more");

    jar.setCookieSync(
      "opaso-theme=system; Domain=.opa.so; Path=/; Secure",
      "https://consulting.opa.so/",
    );
    const opa = load({ jar, storage: { theme: "dark" } });
    expect(opa.storage?.getItem("theme")).toBeNull();
  });
});

describe("High Contrast before paint (PREF-03)", () => {
  it.each([
    [null, false, false],
    [null, true, true],
    ["more", false, true],
    ["default", true, false],
  ])(
    "cookie %s with OS prefers-contrast %s → High Contrast %s",
    (cookie, prefersMoreContrast, expected) => {
      const jar = new CookieJar();
      if (cookie) {
        jar.setCookieSync(
          `opaso-contrast=${cookie}; Domain=.opa.so; Path=/; Secure`,
          "https://opa.so/",
        );
      }
      const page = load({ jar, prefersMoreContrast });
      expect(page.html.getAttribute("data-contrast") === "more").toBe(expected);
    },
  );

  it("survives a missing matchMedia", () => {
    const dom = new JSDOM("<!doctype html><html></html>", {
      url: "https://opa.so/en",
      runScripts: "outside-only",
    });
    expect(() => dom.window.eval(preferencesInitScript)).not.toThrow();
  });
});

describe("blocked storage", () => {
  it("still applies the cookie's contrast when localStorage throws", () => {
    const jar = new CookieJar();
    jar.setCookieSync(
      "opaso-contrast=more; Domain=.opa.so; Path=/; Secure",
      "https://opa.so/",
    );
    jar.setCookieSync(
      "opaso-theme=dark; Domain=.opa.so; Path=/; Secure",
      "https://opa.so/",
    );
    const page = load({ jar, blockStorage: true });
    expect(page.html.getAttribute("data-contrast")).toBe("more");
  });

  it("keeps the old values, and applies them to the page, when cookies are refused", () => {
    const page = load({
      blockCookies: true,
      storage: { theme: "dark", contrast: "more", "preferred-locale": "es" },
    });
    expect(page.html.getAttribute("data-contrast")).toBe("more");
    expect(page.storage?.getItem("theme")).toBe("dark");
    expect(page.storage?.getItem("contrast")).toBe("more");
    expect(page.storage?.getItem("preferred-locale")).toBe("es");
  });

  it("falls back to the OS setting when both stores are blocked", () => {
    const page = load({
      blockCookies: true,
      blockStorage: true,
      prefersMoreContrast: true,
    });
    expect(page.html.getAttribute("data-contrast")).toBe("more");
  });

  it("treats a throwing cookie getter as no choice", () => {
    const dom = new JSDOM("<!doctype html><html></html>", {
      url: "https://opa.so/en",
      runScripts: "outside-only",
    });
    Object.defineProperty(dom.window.document, "cookie", {
      get() {
        throw new DOMException("sandboxed", "SecurityError");
      },
      set() {
        throw new DOMException("sandboxed", "SecurityError");
      },
    });
    dom.window.localStorage.setItem("contrast", "more");
    expect(() => dom.window.eval(preferencesInitScript)).not.toThrow();
    expect(dom.window.document.documentElement.dataset.contrast).toBe("more");
  });
});
