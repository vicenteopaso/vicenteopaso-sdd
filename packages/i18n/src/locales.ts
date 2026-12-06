/** Locales every app supports. Both sites share one language preference. */
export const locales = ["en", "es"] as const;
export type Locale = (typeof locales)[number];

/** Used when neither a stored preference nor the browser names a locale. */
export const defaultLocale: Locale = "en";

export function isValidLocale(value: unknown): value is Locale {
  return (locales as readonly unknown[]).includes(value);
}

/**
 * Request header an app's proxy sets on locale-prefixed requests, so routes
 * that receive no params (a global not-found page) can still localize.
 */
export const LOCALE_REQUEST_HEADER = "x-opaso-locale";

/** The locale a path starts with ("/es/cv" → "es"), or null. */
export function localeFromPath(
  pathname: string | null | undefined,
): Locale | null {
  const segment = pathname?.split("/").filter(Boolean)[0];
  return isValidLocale(segment) ? segment : null;
}
