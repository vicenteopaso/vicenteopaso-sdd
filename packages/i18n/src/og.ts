import type { Locale } from "./locales";

/**
 * Open Graph `og:locale` per locale, shared so opa.so and consulting.opa.so
 * describe the same language the same way (CONSULT-17).
 */
export const ogLocale: Record<Locale, string> = { en: "en_US", es: "es_ES" };
