import {
  applyContrastPreference,
  cookieDomainFor,
  isContrastPreference,
  isSecureCookie,
  isThemeChoice,
  type PreferenceHost,
  readAppliedContrast,
  readCookie,
  readPreference,
  readStoredContrast,
  resolveContrastPreference,
  serializePreferenceCookie,
  writePreference,
} from "../src";

/** A cookie jar that keeps name=value pairs, like document.cookie. */
function fakeHost(
  hostname = "opa.so",
  protocol = "https:",
  { refuse = false, throws = false } = {},
): PreferenceHost & { written: string[] } {
  const jar = new Map<string, string>();
  const written: string[] = [];
  return {
    written,
    location: { hostname, protocol },
    document: {
      get cookie() {
        if (throws) throw new DOMException("sandboxed", "SecurityError");
        return [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
      },
      set cookie(value: string) {
        if (throws) throw new DOMException("sandboxed", "SecurityError");
        written.push(value);
        if (refuse) return;
        const [pair] = value.split(";");
        const [name, ...rest] = pair.split("=");
        jar.set(name, rest.join("="));
      },
    },
  };
}

describe("value guards", () => {
  it.each(["light", "dark", "system"])("accepts theme %s", (value) => {
    expect(isThemeChoice(value)).toBe(true);
  });
  it.each(["sepia", "", null, undefined])("rejects theme %s", (value) => {
    expect(isThemeChoice(value)).toBe(false);
  });
  it.each(["more", "default"])("accepts contrast %s", (value) => {
    expect(isContrastPreference(value)).toBe(true);
  });
  it.each(["less", "", null])("rejects contrast %s", (value) => {
    expect(isContrastPreference(value)).toBe(false);
  });
});

describe("cookieDomainFor (D-04)", () => {
  it.each([
    ["opa.so", ".opa.so"],
    ["consulting.opa.so", ".opa.so"],
    ["www.opa.so", ".opa.so"],
    ["opa.test", ".opa.test"],
    ["consulting.opa.test", ".opa.test"],
    ["opa-so-abc.vercel.app", null],
    ["localhost", null],
    ["127.0.0.1", null],
    ["notopa.so", null],
    ["opa.so.example.com", null],
  ])("%s → %s", (hostname, domain) => {
    expect(cookieDomainFor(hostname)).toBe(domain);
  });
});

describe("isSecureCookie", () => {
  it("is always Secure on opa.so", () => {
    expect(isSecureCookie({ hostname: "opa.so", protocol: "http:" })).toBe(
      true,
    );
  });
  it("is Secure elsewhere only over HTTPS", () => {
    expect(isSecureCookie({ hostname: "opa.test", protocol: "https:" })).toBe(
      true,
    );
    expect(isSecureCookie({ hostname: "opa.test", protocol: "http:" })).toBe(
      false,
    );
    expect(isSecureCookie({ hostname: "localhost", protocol: "http:" })).toBe(
      false,
    );
  });
});

describe("serializePreferenceCookie (PREF-01)", () => {
  it("shares the cookie across *.opa.so", () => {
    expect(
      serializePreferenceCookie("opaso-theme", "dark", {
        hostname: "consulting.opa.so",
        protocol: "https:",
      }),
    ).toBe(
      "opaso-theme=dark; Domain=.opa.so; Path=/; Max-Age=31536000; SameSite=Lax; Secure",
    );
  });

  it("is host-only and not Secure on local http", () => {
    expect(
      serializePreferenceCookie("opaso-locale", "es", {
        hostname: "localhost",
        protocol: "http:",
      }),
    ).toBe("opaso-locale=es; Path=/; Max-Age=31536000; SameSite=Lax");
  });
});

describe("readCookie", () => {
  it("finds a cookie by exact name", () => {
    const cookies = "a=1; opaso-theme=dark; x-opaso-theme=light; empty=";
    expect(readCookie(cookies, "opaso-theme")).toBe("dark");
    expect(readCookie(cookies, "empty")).toBe("");
    expect(readCookie(cookies, "missing")).toBeNull();
  });

  it("skips malformed pairs", () => {
    expect(readCookie("garbage; opaso-locale=es", "opaso-locale")).toBe("es");
    expect(readCookie("", "opaso-locale")).toBeNull();
  });
});

describe("readPreference and writePreference", () => {
  it("writes the shared cookie and reads it back", () => {
    const host = fakeHost();
    expect(writePreference(host, "opaso-contrast", "more")).toBe(true);
    expect(readPreference(host, "opaso-contrast")).toBe("more");
    expect(host.written[0]).toContain("Domain=.opa.so");
  });

  it("reports a refused cookie", () => {
    const host = fakeHost("opa.so", "https:", { refuse: true });
    expect(writePreference(host, "opaso-contrast", "more")).toBe(false);
  });

  it("reports, and does not throw, when cookie access throws", () => {
    const host = fakeHost("opa.so", "https:", { throws: true });
    expect(writePreference(host, "opaso-contrast", "more")).toBe(false);
    expect(readPreference(host, "opaso-contrast")).toBeNull();
  });
});

describe("contrast helpers", () => {
  it.each([
    [null, false, "default"],
    [null, true, "more"],
    ["more" as const, false, "more"],
    ["default" as const, true, "default"],
  ])("stored %s, OS more %s → %s", (stored, os, expected) => {
    expect(resolveContrastPreference(stored, os)).toBe(expected);
  });

  it("reads the stored choice from the shared cookie only", () => {
    const host = fakeHost();
    expect(readStoredContrast(host)).toBeNull();
    writePreference(host, "opaso-contrast", "bogus");
    expect(readStoredContrast(host)).toBeNull();
    writePreference(host, "opaso-contrast", "more");
    expect(readStoredContrast(host)).toBe("more");
  });

  it("sets and clears data-contrast on the root element", () => {
    const root = document.createElement("html");
    applyContrastPreference(root, "more");
    expect(root.getAttribute("data-contrast")).toBe("more");
    expect(readAppliedContrast(root)).toBe("more");
    applyContrastPreference(root, "default");
    expect(root.hasAttribute("data-contrast")).toBe(false);
    expect(readAppliedContrast(root)).toBe("default");
  });
});
