import type { Locale } from "@opaso/i18n";

import { placeholder, type PlaceholderPage } from "@/content/placeholder";

/**
 * The page's only content until phases 6 and 7: its <h1>. The copy is
 * English on both locales until phase 8, so it is marked lang="en".
 */
export function PlaceholderHeading({
  page,
  locale,
}: {
  page: PlaceholderPage;
  locale: Locale;
}) {
  const { lead, accent } = placeholder[page].heading;
  return (
    <section className="c-hero">
      <h1 className="c-hero-title" lang={locale === "en" ? undefined : "en"}>
        {lead}
        <span className="v3-accent-text">{accent}</span>
      </h1>
    </section>
  );
}
