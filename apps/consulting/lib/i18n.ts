import {
  defaultLocale,
  isValidLocale,
  type Locale,
  locales,
} from "@opaso/i18n";

export { defaultLocale, isValidLocale, type Locale, locales };

/**
 * Interface strings for the header, footer, skip link and 404 page. They are
 * opa.so's existing strings for the same controls (apps/opa-so/i18n/*), so
 * both sites name them the same way.
 */
const ui = {
  en: {
    skipToContent: "Skip to main content",
    mainNav: "Main navigation",
    switchLanguage: "Switch language",
    themeToggle: "Toggle color theme",
    highContrast: "High contrast",
    privacyPolicy: "Privacy Policy",
    cookiePolicy: "Cookie Policy",
    accessibility: "Accessibility",
    technicalGovernance: "Technical Governance",
    copyrightTagline: "DESIGNED AND DEVELOPED WITH AI, SDD, AND",
    heartLabel: "love",
    notFound: "Page not found.",
    goHome: "Go home",
  },
  es: {
    skipToContent: "Saltar al contenido principal",
    mainNav: "Navegación principal",
    switchLanguage: "Cambiar idioma",
    themeToggle: "Cambiar el tema de colores",
    highContrast: "Alto contraste",
    privacyPolicy: "Política de privacidad",
    cookiePolicy: "Política de cookies",
    accessibility: "Accesibilidad",
    technicalGovernance: "Gobernanza técnica",
    copyrightTagline: "DISEÑADO Y DESARROLLADO CON IA, SDD Y",
    heartLabel: "amor",
    notFound: "Página no encontrada.",
    goHome: "Ir al inicio",
  },
} as const satisfies Record<Locale, Record<string, string>>;

export type UiStrings = (typeof ui)[Locale];

export function uiStrings(locale: Locale): UiStrings {
  return ui[locale];
}

/** The [lang] segment as a Locale; the layout 404s any other value first. */
export function localeFromParam(lang: string): Locale {
  return isValidLocale(lang) ? lang : defaultLocale;
}
