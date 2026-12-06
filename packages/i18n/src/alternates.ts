import { defaultLocale, type Locale, locales } from "./locales";

/** Locale-prefixed, root-relative path, e.g. ("es", "/cv") → "/es/cv". */
export function localizedPath(locale: Locale, path = ""): `/${string}` {
  return `/${locale}${path}`;
}

export interface LocalizedAlternates {
  canonical: `/${string}`;
  languages: Record<string, `/${string}`>;
}

/**
 * Canonical and hreflang alternates for a page that exists in every locale
 * (ROUTE-03). `path` is the locale-less path ("" for home, "/cv", …);
 * relative URLs resolve against the app's `metadataBase`.
 */
export function localizedAlternates(
  locale: Locale,
  path = "",
): LocalizedAlternates {
  const languages: Record<string, `/${string}`> = {};
  for (const l of locales) {
    languages[l] = localizedPath(l, path);
  }
  languages["x-default"] = localizedPath(defaultLocale, path);
  return { canonical: localizedPath(locale, path), languages };
}
