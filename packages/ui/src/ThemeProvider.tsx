"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";

/**
 * next-themes with opa.so's configuration (STYLE-02): class on <html>,
 * system theme by default. The shared `opaso-theme` cookie reaches it
 * through the bridge in @opaso/preferences' init script, which runs first
 * and writes next-themes' localStorage copy (D-03, ADR-0006).
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
