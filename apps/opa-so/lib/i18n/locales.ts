/**
 * Locales and the locale request header, shared with every app through
 * @opaso/i18n (ROUTE-01). Re-exported here so opa.so code keeps one import
 * path for its i18n helpers.
 */
export {
  defaultLocale,
  isValidLocale,
  type Locale,
  LOCALE_REQUEST_HEADER,
  locales,
} from "@opaso/i18n";
