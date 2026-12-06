/**
 * First-party preference cookies shared by opa.so and consulting.opa.so
 * (PREF-01, D-02, D-04, ADR-0006).
 */

export const THEME_COOKIE = "opaso-theme";
export const CONTRAST_COOKIE = "opaso-contrast";
export const LOCALE_COOKIE = "opaso-locale";

/**
 * The locales the language cookie may hold. Packages can't import each
 * other here, so apps/opa-so's i18n tests check this matches @opaso/i18n.
 */
export const PREFERENCE_LOCALES = ["en", "es"] as const;

/** One year, as the old `preferred-locale` cookie had. */
export const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Where each preference lived before the shared cookies (PREF-02). */
export const LEGACY = {
  /** Host-only cookie, also read by the proxy until it expires. */
  localeCookie: "preferred-locale",
  localeStorageKey: "preferred-locale",
  contrastStorageKey: "contrast",
  /** next-themes' key. Kept: the bridge rewrites it from the cookie (D-03). */
  themeStorageKey: "theme",
} as const;

export interface CookieLocation {
  hostname: string;
  protocol: string;
}

/**
 * The cookie `Domain` for a host (D-04): `.opa.so` across the production
 * sites, `.opa.test` across the CI test hosts, and none (host-only)
 * anywhere else. `vercel.app` is a public suffix, so previews never share.
 */
export function cookieDomainFor(hostname: string): string | null {
  if (hostname === "opa.so" || hostname.endsWith(".opa.so")) return ".opa.so";
  if (hostname === "opa.test" || hostname.endsWith(".opa.test")) {
    return ".opa.test";
  }
  return null;
}

/** `Secure` always on opa.so; elsewhere only over HTTPS (D-04). */
export function isSecureCookie({
  hostname,
  protocol,
}: CookieLocation): boolean {
  return cookieDomainFor(hostname) === ".opa.so" || protocol === "https:";
}

/** A `document.cookie` assignment that stores one preference for a year. */
export function serializePreferenceCookie(
  name: string,
  value: string,
  location: CookieLocation,
): string {
  const domain = cookieDomainFor(location.hostname);
  return [
    `${name}=${value}`,
    ...(domain ? [`Domain=${domain}`] : []),
    "Path=/",
    `Max-Age=${COOKIE_MAX_AGE}`,
    "SameSite=Lax",
    ...(isSecureCookie(location) ? ["Secure"] : []),
  ].join("; ");
}

/** The value of cookie `name` in a `Cookie` header or `document.cookie`. */
export function readCookie(cookies: string, name: string): string | null {
  for (const pair of cookies.split(";")) {
    const separator = pair.indexOf("=");
    if (separator === -1) continue;
    if (pair.slice(0, separator).trim() === name) {
      return pair.slice(separator + 1).trim();
    }
  }
  return null;
}
