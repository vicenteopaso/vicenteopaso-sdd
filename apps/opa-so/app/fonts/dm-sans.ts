import localFont from "next/font/local";

// Heading font (h1-h6 in styles/globals.css). The files live in
// packages/ui/src/fonts, shared with consulting.opa.so's legal pages. Through next/font it gets a
// size-adjusted fallback, so headings don't reflow when it swaps in, and
// content-hashed, immutable URLs. Not preloaded: most pages never use it.
// Shared by both root layouts: app/[lang]/layout.tsx and
// app/global-not-found.tsx (which renders its own <html>).
//
// The WOFF2 files are subset to Latin plus the punctuation, arrow, math and
// shape blocks the content uses (→ ↗ ≥ ●), keeping every variable axis and
// OpenType feature (88 -> 74 KB, 112 -> 89 KB). Latin Extended letters (ł, ő, ...) are not
// included and would render in the fallback. Regenerate from the upstream
// DM Sans variable TTFs with fontTools:
//   pyftsubset <font>.ttf --flavor=woff2 --layout-features='*' \
//     --name-IDs='*' --notdef-outline --glyph-names --unicodes="U+0000-00FF,U+0131,\
//     U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,\
//     U+2000-206F,U+20AC,U+2122,U+2190-21FF,U+2200-22FF,U+25A0-25FF,\
//     U+FEFF,U+FFFD"
// test/e2e/font-coverage.spec.ts fails CI if any page renders a character in
// a web font (this one included) that its files lack, new copy included.
// --glyph-names is required: without it Chrome renders the headings a few
// pixels differently (caught by a pixel-exact screenshot diff).
export const dmSans = localFont({
  src: [
    {
      path: "../../../../packages/ui/src/fonts/dm-sans/DMSans-VariableFont_opsz,wght.woff2",
      weight: "100 900",
      style: "normal",
    },
    {
      path: "../../../../packages/ui/src/fonts/dm-sans/DMSans-Italic-VariableFont_opsz,wght.woff2",
      weight: "100 900",
      style: "italic",
    },
  ],
  variable: "--font-dm-sans",
  display: "swap",
  preload: false,
});
