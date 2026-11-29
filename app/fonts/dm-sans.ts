import localFont from "next/font/local";

// Heading font (h1-h6 in styles/globals.css). Through next/font it gets a
// size-adjusted fallback, so headings don't reflow when it swaps in, and
// content-hashed, immutable URLs. Not preloaded: most pages never use it.
// Shared by both root layouts: app/[lang]/layout.tsx and
// app/global-not-found.tsx (which renders its own <html>).
export const dmSans = localFont({
  src: [
    {
      path: "./dm-sans/DMSans-VariableFont_opsz,wght.woff2",
      weight: "100 900",
      style: "normal",
    },
    {
      path: "./dm-sans/DMSans-Italic-VariableFont_opsz,wght.woff2",
      weight: "100 900",
      style: "italic",
    },
  ],
  variable: "--font-dm-sans",
  display: "swap",
  preload: false,
});
