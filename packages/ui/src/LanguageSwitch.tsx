"use client";

import type { Locale } from "@opaso/i18n";
import { usePathname, useRouter } from "next/navigation";

interface LanguageSwitchProps {
  locale: Locale;
  /** Each language's name in the current UI language. */
  names: Record<Locale, string>;
  /** Prefix of the accessible name, e.g. "Switch language". */
  label: string;
}

/**
 * Switches between English and Spanish on the same page. The new locale is
 * stored by LocaleProvider when the route changes.
 */
export function LanguageSwitch({ locale, names, label }: LanguageSwitchProps) {
  const pathname = usePathname();
  const router = useRouter();
  const next: Locale = locale === "en" ? "es" : "en";

  const switchLocale = () => {
    const safe = pathname || `/${locale}`;
    router.push(safe.replace(`/${locale}`, `/${next}`) as `/${string}`);
  };

  return (
    <button
      type="button"
      onClick={switchLocale}
      className="v3-nav-btn"
      aria-label={`${label}: ${names[next]}`}
    >
      {names[next]}
    </button>
  );
}
