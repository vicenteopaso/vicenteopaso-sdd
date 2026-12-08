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
  const policy = (slug: string) => localizedPath(locale, `/${slug}`);

  const links = [
    { label: t.privacyPolicy, href: policy("privacy-policy") },
    { label: t.cookiePolicy, href: policy("cookie-policy") },
    { label: t.accessibility, href: policy("accessibility") },
    { label: t.technicalGovernance, href: policy("technical-governance") },
  ];

  return (
    <SiteFooter
      owner={identity.name}
      location={identity.location}
      tagline={t.copyrightTagline}
      heartLabel={t.heartLabel}
      links={links}
    />
  );
}
