"use client";

import { identity } from "@opaso/identity";
import { type FooterLink, SiteFooter, useLocale } from "@opaso/ui";

import { consultingUrl } from "@/lib/consulting";
import { useTranslations } from "@/lib/i18n";

/** opa.so's footer: the shared shell (@opaso/ui) with opa.so's content. */
export function BrutalistFooter() {
  const t = useTranslations();
  const { locale } = useLocale();

  const footerLinks: FooterLink[] = [
    { labelKey: "footer.privacyPolicy" as const, path: "privacy-policy" },
    { labelKey: "footer.cookiePolicy" as const, path: "cookie-policy" },
    { labelKey: "footer.accessibility" as const, path: "accessibility" },
    {
      labelKey: "footer.technicalGovernance" as const,
      path: "technical-governance",
    },
    { labelKey: "footer.techStack" as const, path: "tech-stack" },
  ].map((l) => ({ label: t(l.labelKey), href: `/${locale}/${l.path}` }));
  // The consulting site (OPA-02).
  footerLinks.push({
    label: t("footer.consulting"),
    href: consultingUrl(locale, "footer"),
  });

  return (
    <SiteFooter
      owner={identity.name}
      location={identity.location}
      tagline={t("footer.copyrightTagline")}
      heartLabel={t("footer.heartLabel")}
      links={footerLinks}
    />
  );
}
