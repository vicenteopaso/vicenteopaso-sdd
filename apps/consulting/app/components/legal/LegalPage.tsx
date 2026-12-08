import type { Locale } from "@opaso/i18n";
import { localizedPath, ogLocale } from "@opaso/i18n";
import { identity } from "@opaso/identity";
import { type LegalSlug, loadLegalPage } from "@opaso/legal";
import { MarkdownArticle } from "@opaso/ui/markdown";
import type { Metadata } from "next";

import { dmSans } from "@/app/fonts/dm-sans";

/**
 * The legal pages on consulting.opa.so's own domain (OPA-05). The text is
 * @opaso/legal's and the renderer @opaso/ui's, the same opa.so uses. The canonical URL is opa.so's copy, so search engines
 * index one of the two.
 */
export function legalPageMetadata(slug: LegalSlug, locale: Locale): Metadata {
  const { data } = loadLegalPage(locale, slug);
  const path = localizedPath(locale, `/${slug}`);
  return {
    metadataBase: new URL(identity.sites.consulting),
    title: data.title,
    description: data.description,
    alternates: { canonical: `${identity.sites.personal}${path}` },
    openGraph: {
      type: "website",
      siteName: "consulting.opa.so",
      locale: ogLocale[locale],
      url: path,
      title: data.title,
      description: data.description,
    },
  };
}

// As on opa.so: these two show their description under the title.
const withDescription = new Set<LegalSlug>([
  "accessibility",
  "technical-governance",
]);

export function LegalPage({
  slug,
  locale,
}: {
  slug: LegalSlug;
  locale: Locale;
}) {
  const { data, content } = loadLegalPage(locale, slug);
  return (
    // The renderer opa.so's legal pages use (@opaso/ui/markdown), so both
    // sites show them alike; styles/legal.css adds what this site's base
    // styles lack (the heading font).
    <div className={`c-legal ${dmSans.variable}`}>
      <MarkdownArticle
        title={data.title}
        description={withDescription.has(slug) ? data.description : undefined}
      >
        {content}
      </MarkdownArticle>
    </div>
  );
}
