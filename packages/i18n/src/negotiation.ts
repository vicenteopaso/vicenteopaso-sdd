import { defaultLocale, isValidLocale, type Locale, locales } from "./locales";

/**
 * Two-letter language codes from an Accept-Language header, highest quality
 * first ("es-MX,es;q=0.9,en;q=0.8" → ["es", "es", "en"]). Entries with an
 * unreadable quality sort last; ties keep header order.
 */
export function parseAcceptLanguage(
  header: string | null | undefined,
): string[] {
  return (header ?? "")
    .split(",")
    .map((item) => {
      const parts = item.trim().split(";");
      // split() always returns at least one element.
      const lang = parts[0].trim().toLowerCase().slice(0, 2);
      const qPart = parts.find((p) => /^\s*q\s*=/i.test(p));
      const q = qPart ? parseFloat(qPart.replace(/^\s*q\s*=\s*/i, "")) : 1;
      return { lang, q: Number.isFinite(q) ? q : 0 };
    })
    .sort((a, b) => b.q - a.q)
    .map(({ lang }) => lang);
}

interface DetectLocaleInput {
  /** Stored preferences, most authoritative first (shared cookie, then legacy). */
  stored?: readonly (string | null | undefined)[];
  acceptLanguage?: string | null;
}

/**
 * The locale for a request: the first valid stored preference, then the
 * browser's Accept-Language, then the default (ROUTE-01).
 */
export function detectLocale({
  stored = [],
  acceptLanguage,
}: DetectLocaleInput): Locale {
  const preference = stored.find(isValidLocale);
  if (preference) return preference;
  const browser = parseAcceptLanguage(acceptLanguage).find(isValidLocale);
  return browser ?? defaultLocale;
}

export type LocaleRouting =
  | { kind: "localized"; locale: Locale }
  | { kind: "redirect"; pathname: `/${string}` };

/**
 * Whether a path already carries a locale or must redirect to one. The
 * preferred locale is computed only when a redirect is needed. Proxies send
 * the redirect as 307 with the query kept (ROUTE-01, ROUTE-02).
 */
export function routeLocale(
  pathname: string,
  preferred: () => Locale,
): LocaleRouting {
  const locale = locales.find(
    (l) => pathname.startsWith(`/${l}/`) || pathname === `/${l}`,
  );
  if (locale) return { kind: "localized", locale };
  const target = preferred();
  return {
    kind: "redirect",
    pathname: pathname === "/" ? `/${target}` : `/${target}${pathname}`,
  };
}
