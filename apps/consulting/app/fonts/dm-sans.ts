import localFont from "next/font/local";

// DM Sans, opa.so's heading font, for the legal pages' headings
// (styles/legal.css), so they look as on opa.so (OPA-05). One set of files
// in packages/ui/src/fonts; subsetting notes in apps/opa-so/app/fonts/dm-sans.ts.
// Not preloaded: only the legal pages use it.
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
