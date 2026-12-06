"use client";

import {
  defaultLocale,
  isValidLocale,
  type Locale,
  localeFromPath,
} from "@opaso/i18n";
import { LOCALE_COOKIE, writePreference } from "@opaso/preferences";
import { useParams, usePathname } from "next/navigation";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

interface LocaleContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

/**
 * Stores the language in the shared `opaso-locale` cookie, which the
 * proxies of both sites read for unprefixed URLs (PREF-01, ROUTE-01).
 */
function persistLocale(locale: Locale) {
  // Refused cookies only mean the next unprefixed visit negotiates the
  // language from Accept-Language again; nothing to report.
  writePreference(window, LOCALE_COOKIE, locale);
}

export function LocaleProvider({
  initialLocale = defaultLocale,
  children,
}: {
  initialLocale?: Locale;
  children: ReactNode;
}) {
  const params = useParams<{ lang?: string }>();
  const pathname = usePathname();
  const routeLocaleFromParams = isValidLocale(params?.lang)
    ? params.lang
    : null;
  const [locale, setLocaleState] = useState<Locale>(
    routeLocaleFromParams ?? initialLocale,
  );

  // On mount, persist the server-determined locale.
  useEffect(() => {
    persistLocale(routeLocaleFromParams ?? initialLocale);
  }, [initialLocale, routeLocaleFromParams]);

  useEffect(() => {
    const routeLocale = localeFromPath(pathname);
    if (!routeLocale) return;
    setLocaleState((currentLocale) => {
      if (currentLocale === routeLocale) return currentLocale;
      persistLocale(routeLocale);
      return routeLocale;
    });
  }, [pathname]);

  const setLocale = useCallback((newLocale: Locale) => {
    if (!isValidLocale(newLocale)) return;
    setLocaleState(newLocale);
    persistLocale(newLocale);
  }, []);

  return (
    <LocaleContext.Provider value={{ locale, setLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextType {
  const context = useContext(LocaleContext);
  if (!context) {
    return { locale: defaultLocale, setLocale: () => {} };
  }
  return context;
}
