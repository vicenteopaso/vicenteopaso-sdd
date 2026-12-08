"use client";

import { identity } from "@opaso/identity";
import { SiteFooter, useLocale } from "@opaso/ui";

import { uiStrings } from "@/lib/i18n";

/**
 * consulting.opa.so's footer: the shared shell (@opaso/ui). The policy links
 * point at opa.so's pages, as in the design reference.
 */
export function ConsultingFooter() {
  const { locale } = useLocale();
  const t = uiStrings(locale);
  const year = new Date().getFullYear();
  const policy = (path: string) =>
    `${identity.sites.personal}/${locale}/${path}`;

  const links = [
    { label: t.privacyPolicy, href: policy("privacy-policy") },
    { label: t.cookiePolicy, href: policy("cookie-policy") },
    { label: t.accessibility, href: policy("accessibility") },
    { label: t.technicalGovernance, href: policy("technical-governance") },
  ];

  return (
    <SiteFooter
      copyright={
        <span>
          © {year} {identity.name} · Benalmádena, Málaga
        </span>
      }
      links={links}
    />
  );
}
