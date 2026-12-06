/**
 * Colour values for the places CSS custom properties can't reach: the
 * `themeColor` viewport metadata, `msapplication-TileColor`, the web
 * manifest and the Open Graph images (rendered by `next/og`, which takes
 * literal colours). Everything else uses the custom properties in
 * `tokens.css`. Values are unchanged from opa.so's (STYLE-01, ADR-0007).
 */

/** Browser UI colour (`<meta name="theme-color">`) per OS theme. */
export const themeColor = {
  light: "#f6f1e7",
  dark: "#0d0c0a",
} as const;

/** Windows tile colour (`msapplication-TileColor`). */
export const tileColor = themeColor.dark;

/** Web manifest `background_color` and `theme_color`. */
export const manifestColors = {
  background: themeColor.light,
  theme: themeColor.dark,
} as const;

/**
 * Open Graph image palette. Deliberately not the `--v3-*` palette: the
 * images are tuned for social previews, where they sit on unknown
 * backgrounds.
 */
export const ogPalette = {
  ink: "#0c0b09",
  cream: "#f0ebe1",
  red: "#cf201d",
  muted: "#8f897f",
  /** Dark-theme panel divider (on cream background). */
  panelRule: "#cfc7bb",
  /** Dark-theme panel muted text (on cream background). */
  panelMuted: "#7d776f",
  /** Light-theme panel divider (on ink background). */
  lightPanelRule: "#3a3530",
  /** Light-theme panel muted text (on ink background); same as `muted`. */
  lightPanelMuted: "#8f897f",
} as const;
