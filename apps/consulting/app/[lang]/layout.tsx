import "../../styles/globals.css";

import { identity } from "@opaso/identity";
import { preferencesInitScript } from "@opaso/preferences";
import { themeColor } from "@opaso/tokens";
import { LocaleProvider, ThemeProvider } from "@opaso/ui";
import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import type React from "react";

import { ConsultingFooter } from "@/app/components/ConsultingFooter";
import { ConsultingHeader } from "@/app/components/ConsultingHeader";
import { SpeedInsightsWrapper } from "@/app/components/SpeedInsightsWrapper";
import { localeFromParam, locales, uiStrings } from "@/lib/i18n";

const inter = Inter({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

// Root layout under [lang], so <html lang> is right in the prerendered HTML
// for each locale (ADR-0004). Unknown locales 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

// Absolute URLs for the Open Graph images, which the layout level resolves.
export const metadata: Metadata = {
  metadataBase: new URL(identity.sites.consulting),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: themeColor.light },
    { media: "(prefers-color-scheme: dark)", color: themeColor.dark },
  ],
};

interface RootLayoutProps {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}

export default async function RootLayout({
  children,
  params,
}: RootLayoutProps) {
  const locale = localeFromParam((await params).lang);
  const t = uiStrings(locale);

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          // Runs first, before paint and before next-themes: hands the shared
          // theme cookie to next-themes and applies High Contrast, so nothing
          // flashes (@opaso/preferences, ADR-0006).
          dangerouslySetInnerHTML={{ __html: preferencesInitScript }}
        />
      </head>
      <body className="c-body">
        <ThemeProvider>
          <LocaleProvider initialLocale={locale}>
            <a href="#main-content" className="skip-link">
              {t.skipToContent}
            </a>
            <ConsultingHeader />
            <main id="main-content" className="c-main">
              {children}
            </main>
            <ConsultingFooter />
          </LocaleProvider>
        </ThemeProvider>
        <SpeedInsightsWrapper />
      </body>
    </html>
  );
}
