import type { Locale } from "@opaso/i18n";

import { content } from "@/content";

/**
 * The page's only content until phases 6 and 7: its <h1>, from the content
 * model. The copy is English on both locales until phase 8, so it is marked
 * with the language it is written in when that differs from the page's.
 */
export function PlaceholderHeading({
  page,
  locale,
}: {
  page: "home" | "rates";
  locale: Locale;
}) {
  const copy = content(locale);
  const { lead, accent } = copy[page].hero.heading;
  return (
    <section className="c-hero">
      <h1
        className="c-hero-title"
        lang={copy.lang === locale ? undefined : copy.lang}
      >
        {lead}
        <span className="v3-accent-text">{accent}</span>
      </h1>
    </section>
  );
}
