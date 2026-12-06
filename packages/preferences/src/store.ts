import {
  type CookieLocation,
  readCookie,
  serializePreferenceCookie,
} from "./cookies";

/** The parts of `window` the preference store uses. */
export interface PreferenceHost {
  readonly document: { cookie: string };
  readonly location: CookieLocation;
}

/** A stored preference, or null when absent or unreadable. */
export function readPreference(
  host: PreferenceHost,
  name: string,
): string | null {
  try {
    return readCookie(host.document.cookie, name);
  } catch {
    // Cookie access throws in sandboxed documents; that reads as "no
    // choice", so defaults (system theme, OS contrast) still apply.
    return null;
  }
}

/**
 * Stores a preference for every *.opa.so site. Returns false when the
 * browser refused it (cookies blocked); the choice then applies to the
 * current page only, and the caller says so in its logs.
 */
export function writePreference(
  host: PreferenceHost,
  name: string,
  value: string,
): boolean {
  try {
    host.document.cookie = serializePreferenceCookie(
      name,
      value,
      host.location,
    );
  } catch {
    // Same as a refused cookie: reported through the return value.
    return false;
  }
  return readPreference(host, name) === value;
}
