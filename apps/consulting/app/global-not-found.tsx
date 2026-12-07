import "../styles/globals.css";

import { LOCALE_REQUEST_HEADER } from "@opaso/i18n";
import type { Metadata, Route } from "next";
import { headers } from "next/headers";
import Link from "next/link";

import {
  defaultLocale,
  isValidLocale,
  type Locale,
  uiStrings,
} from "@/lib/i18n";

// 404 page for every unmatched URL (experimental.globalNotFound, ADR-0004).
// It bypasses the [lang] layout, so it imports the styles itself and
// localizes from the header proxy.ts sets.
export const metadata: Metadata = {
  title: "404 — consulting.opa.so",
  robots: { index: false, follow: false },
};

async function requestLocale(): Promise<Locale> {
  const value = (await headers()).get(LOCALE_REQUEST_HEADER);
  return value && isValidLocale(value) ? value : defaultLocale;
}

export default async function GlobalNotFound() {
  const locale = await requestLocale();
  const t = uiStrings(locale);

  return (
    <html lang={locale}>
      <body className="c-body">
        <main id="main-content" className="c-main c-not-found">
          <h1 className="c-hero-title">404</h1>
          <p>{t.notFound}</p>
          <Link href={`/${locale}` as Route}>{t.goHome}</Link>
        </main>
      </body>
    </html>
  );
}
