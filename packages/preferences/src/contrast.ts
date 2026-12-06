/**
 * High Contrast mode (WCAG 2.1 technique G174, ADR-0003).
 *
 * The applied preference lives in one place, `data-contrast="more"` on
 * <html>, which the High Contrast tokens key off. An explicit choice is
 * stored in the shared `opaso-contrast` cookie (ADR-0006); without one,
 * the OS "increase contrast" setting applies.
 */
import { CONTRAST_COOKIE } from "./cookies";
import { type PreferenceHost, readPreference } from "./store";
import { type ContrastPreference, isContrastPreference } from "./values";

export const CONTRAST_ATTRIBUTE = "data-contrast";
export const CONTRAST_MEDIA_QUERY = "(prefers-contrast: more)";

/** An explicit choice always wins; without one, follow the OS. */
export function resolveContrastPreference(
  stored: ContrastPreference | null,
  prefersMoreContrast: boolean,
): ContrastPreference {
  if (stored) return stored;
  return prefersMoreContrast ? "more" : "default";
}

/** The visitor's explicit choice, or null when there is none. */
export function readStoredContrast(
  host: PreferenceHost,
): ContrastPreference | null {
  const value = readPreference(host, CONTRAST_COOKIE);
  return isContrastPreference(value) ? value : null;
}

export function applyContrastPreference(
  root: Element,
  preference: ContrastPreference,
): void {
  if (preference === "more") {
    root.setAttribute(CONTRAST_ATTRIBUTE, "more");
  } else {
    root.removeAttribute(CONTRAST_ATTRIBUTE);
  }
}

export function readAppliedContrast(root: Element): ContrastPreference {
  return root.getAttribute(CONTRAST_ATTRIBUTE) === "more" ? "more" : "default";
}
