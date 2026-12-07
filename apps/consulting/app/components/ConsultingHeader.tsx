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

import { uiStrings } from "@/lib/i18n";

// A refused cookie only means the choice lasts for this page; there is
// nowhere useful to report it from a placeholder page.
const ignoreSaveFailure = () => undefined;

/** consulting.opa.so's header: the shared shell (@opaso/ui) with its content. */
export function ConsultingHeader() {
  const { locale } = useLocale();
  const t = uiStrings(locale);

  const brand = (
    <Link href={`/${locale}` as Route} className="c-wordmark">
      <span className="c-wordmark-sub">consulting.</span>opa.so
    </Link>
  );

  const links = [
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
