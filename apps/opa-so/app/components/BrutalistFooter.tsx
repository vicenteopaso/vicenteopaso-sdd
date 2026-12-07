"use client";

import { type FooterLink, SiteFooter, useLocale } from "@opaso/ui";

import { consultingUrl } from "@/lib/consulting";
import { useTranslations } from "@/lib/i18n";

/** opa.so's footer: the shared shell (@opaso/ui) with opa.so's content. */
export function BrutalistFooter() {
  const t = useTranslations();
  const { locale } = useLocale();
  const year = new Date().getFullYear();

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

  const copyright = (
    <>
      <span>{t("footer.copyrightName", { year })}</span>
      <span>
        {/* Non-breaking space keeps the heart on the same line as the
            last word when the tagline wraps on mobile. */}
        {t("footer.copyrightTagline")}
        {" "}
        {/* U+FE0E forces the text glyph, so the theme red applies instead
            of the platform's fixed-colour emoji. */}
        <span
          className="v3-footer-heart"
          role="img"
          aria-label={t("footer.heartLabel")}
        >
          {"❤︎"}
        </span>
      </span>
    </>
  );

  return <SiteFooter copyright={copyright} links={footerLinks} />;
}
