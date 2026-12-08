"use client";

import { localizedPath } from "@opaso/i18n";
import { identity } from "@opaso/identity";
import { SiteFooter, useLocale } from "@opaso/ui";

import { uiStrings } from "@/lib/i18n";

/**
 * consulting.opa.so's footer: the shared shell (@opaso/ui). The policy links
 * stay on this domain: the pages render @opaso/legal, the text opa.so serves
 * too (OPA-05).
 */
export function ConsultingFooter() {
  const { locale } = useLocale();
  const t = uiStrings(locale);
  const year = new Date().getFullYear();
  const policy = (slug: string) => localizedPath(locale, `/${slug}`);

  const links = [
    { label: t.privacyPolicy, href: policy("privacy-policy") },
    { label: t.cookiePolicy, href: policy("cookie-policy") },
    { label: t.accessibility, href: policy("accessibility") },
    { label: t.technicalGovernance, href: policy("technical-governance") },
  ];

  return (
    <SiteFooter
      copyright={
        <>
          <span>
            © {year} {identity.name} · Benalmádena, Málaga
          </span>
          {/* The tagline and heart as in opa.so's footer (BrutalistFooter). */}
          <span>
            {t.copyrightTagline}
            {"\u00A0"}
            {/* U+FE0E forces the text glyph, so the theme red applies. */}
            <span
              className="v3-footer-heart"
              role="img"
              aria-label={t.heartLabel}
            >
              {"❤︎"}
            </span>
          </span>
        </>
      }
      links={links}
    />
  );
}
