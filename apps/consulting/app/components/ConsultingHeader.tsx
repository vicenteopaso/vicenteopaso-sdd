"use client";

import { identity } from "@opaso/identity";
import {
  ContrastToggle,
  LanguageSwitch,
  SiteHeader,
  ThemeToggle,
  useLocale,
} from "@opaso/ui";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { content } from "@/content";
import { uiStrings } from "@/lib/i18n";
import { landingSectionIds } from "@/lib/landing";

// A refused cookie only means the choice lasts for this page; there is
// nowhere useful to report it from these pages yet.
const ignoreSaveFailure = () => undefined;

/** consulting.opa.so's header: the shared shell (@opaso/ui) with its content. */
export function ConsultingHeader() {
  const { locale } = useLocale();
  const t = uiStrings(locale);
  const copy = content(locale);
  const onRateCard = usePathname().endsWith("/rates");
  const lang = copy.lang === locale ? undefined : copy.lang;

  // The landing page shows where the practice works; the rate card says it
  // is unlisted (both from the design references).
  const brand = (
    <>
      <Link href={`/${locale}` as Route} className="c-wordmark">
        <span className="c-wordmark-sub">consulting.</span>opa.so
      </Link>
      <span className="v3-nav-meta" lang={lang}>
        {onRateCard ? copy.rates.header.badge : copy.home.header.location}
      </span>
    </>
  );

  // Section anchors only on the landing page, where the sections are.
  const { nav } = copy.home.header;
  const anchors = onRateCard
    ? []
    : [
        { label: nav.practices, href: `#${landingSectionIds.practices}` },
        { label: nav.engagements, href: `#${landingSectionIds.engagements}` },
        { label: nav.process, href: `#${landingSectionIds.process}` },
        { label: nav.contact, href: `#${landingSectionIds.contact}` },
      ];

  const links = [
    ...anchors,
    { label: "opa.so ↗", href: `${identity.sites.personal}/${locale}` },
  ];

  const controls = (
    <>
      <LanguageSwitch
        locale={locale}
        names={{ en: "EN", es: "ES" }}
        label={t.switchLanguage}
      />
      <span aria-hidden="true" className="v3-nav-sep">
        ·
      </span>
      <ThemeToggle label={t.themeToggle} onSaveFailure={ignoreSaveFailure} />
      <ContrastToggle
        label={t.highContrast}
        onSaveFailure={ignoreSaveFailure}
      />
    </>
  );

  return (
    <SiteHeader
      brand={brand}
      navLabel={t.mainNav}
      links={links}
      controls={controls}
    />
  );
}
