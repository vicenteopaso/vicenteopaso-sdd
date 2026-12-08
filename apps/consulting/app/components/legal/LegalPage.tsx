import type { Locale } from "@opaso/i18n";
import { localizedPath, ogLocale } from "@opaso/i18n";
import { identity } from "@opaso/identity";
import { type LegalSlug, loadLegalPage } from "@opaso/legal";
import type { Metadata } from "next";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * The legal pages on consulting.opa.so's own domain (OPA-05). The text is
 * @opaso/legal's, the same files opa.so renders; the styling is this site's
 * (styles/legal.css). The canonical URL is opa.so's copy, so search engines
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

export function LegalPage({
  slug,
  locale,
}: {
  slug: LegalSlug;
  locale: Locale;
}) {
  const { data, content } = loadLegalPage(locale, slug);
  return (
    <article className="c-legal" lang={locale}>
      <h1 className="c-legal-title">{data.title}</h1>
      {/* GFM, for the cookie lists' tables. Their cells wrap at 360 px
          (styles/legal.css), so nothing scrolls sideways. */}
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </article>
  );
}
