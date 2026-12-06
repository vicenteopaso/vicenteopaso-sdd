import type { ThemeChoice } from "./values";

/**
 * The theme toggle's next choice (PREF-03, unchanged from opa.so).
 *
 * Visitors land on their OS theme (`prefers-color-scheme`). The toggle is
 * binary: it flips to the opposite of what is showing. When that opposite
 * is the OS theme, it chooses "system" instead, so the site goes back to
 * following the OS rather than pinning a copy of it.
 */
export function nextThemeChoice(
  resolvedTheme: string | undefined,
  systemTheme: string | undefined,
): ThemeChoice {
  const next = resolvedTheme === "light" ? "dark" : "light";
  return next === systemTheme ? "system" : next;
}
