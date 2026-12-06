import "../../styles/globals.css";

import { preferencesInitScript } from "@opaso/preferences";
import { themeColor, tileColor } from "@opaso/tokens";
import { LocaleProvider, ThemeProvider } from "@opaso/ui";
import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import type React from "react";

import { AnalyticsWrapper } from "@/app/components/AnalyticsWrapper";
import { BrutalistFooter } from "@/app/components/BrutalistFooter";
import { BrutalistNav } from "@/app/components/BrutalistNav";
import { ErrorBoundary } from "@/app/components/ErrorBoundary";
import { GlobalErrorHandler } from "@/app/components/GlobalErrorHandler";
import { JsonLd } from "@/app/components/JsonLd";
import { WebMcpInit } from "@/app/components/WebMcpInit";
import { dmSans } from "@/app/fonts/dm-sans";
import { getLocaleFromParams, getTranslations, locales } from "@/lib/i18n";
import { baseMetadata, getWebsiteJsonLd } from "@/lib/seo";

const inter = Inter({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-inter",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const iconsCacheVersion = process.env.NEXT_PUBLIC_ICONS_CACHE_DATE ?? "1";

// Root layout for every page. It lives under [lang] so <html lang> is correct
// in the prerendered HTML for each locale (ADR-0004). Unknown locales 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = getLocaleFromParams({ lang });
  return baseMetadata({
    icons: {
      icon: [
        {
          url: `/favicon.svg?v=${iconsCacheVersion}`,
          type: "image/svg+xml",
        },
        {
          url: `/favicon.ico?v=${iconsCacheVersion}`,
        },
        {
          url: `/assets/images/favicon-32x32.png?v=${iconsCacheVersion}`,
          sizes: "32x32",
          type: "image/png",
        },
        {
          url: `/assets/images/favicon-16x16.png?v=${iconsCacheVersion}`,
          sizes: "16x16",
          type: "image/png",
        },
      ],
      apple: `/apple-touch-icon.png?v=${iconsCacheVersion}`,
      shortcut: `/favicon.ico?v=${iconsCacheVersion}`,
    },
    manifest: `/${locale}/manifest.webmanifest`,
    other: {
      "msapplication-config": "/browserconfig.xml",
      "msapplication-TileColor": tileColor,
    },
  });
}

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
  const { lang } = await params;
  const locale = getLocaleFromParams({ lang });
  const t = getTranslations(locale);

  return (
    <html
      lang={locale}
      // globals.css sets `scroll-behavior: smooth` for in-page anchors. This
      // opts in to Next turning it off during route changes; without it the
      // scroll-to-top animates, gets cut short, and pages land 70px down
      // under the sticky nav.
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${inter.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} ${dmSans.variable}`}
    >
      <head>
        <script
          // Runs first, before paint and before next-themes: migrates old
          // preferences to the shared *.opa.so cookies, hands the theme to
          // next-themes and applies High Contrast, so nothing flashes
          // (@opaso/preferences, ADR-0006).
          dangerouslySetInnerHTML={{ __html: preferencesInitScript }}
        />
      </head>
      <body
        className="flex min-h-screen flex-col antialiased"
        style={{ background: "var(--v3-bg)", color: "var(--v3-fg)" }}
      >
        <ThemeProvider>
          <LocaleProvider initialLocale={locale}>
            <GlobalErrorHandler />
            <a href="#main-content" className="skip-link">
              {t("a11y.skipToContent")}
            </a>
            <style>{`::selection { background-color: var(--v3-accent); color: var(--selection-text); }`}</style>
            <JsonLd data={getWebsiteJsonLd(locale)} />
            <BrutalistNav />
            <ErrorBoundary>
              <main id="main-content" className="flex-1 w-full flex flex-col">
                {children}
              </main>
            </ErrorBoundary>
            <BrutalistFooter />
            <WebMcpInit />
          </LocaleProvider>
        </ThemeProvider>
        <AnalyticsWrapper />
      </body>
    </html>
  );
}
