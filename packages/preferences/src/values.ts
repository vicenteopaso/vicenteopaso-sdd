/**
 * The preference values every *.opa.so site stores (PREF-01). No theme
 * cookie means "system"; no contrast cookie means "follow the OS".
 */
export type ThemeChoice = "light" | "dark" | "system";
export type ContrastPreference = "more" | "default";

export function isThemeChoice(value: unknown): value is ThemeChoice {
  return value === "light" || value === "dark" || value === "system";
}

export function isContrastPreference(
  value: unknown,
): value is ContrastPreference {
  return value === "more" || value === "default";
}
