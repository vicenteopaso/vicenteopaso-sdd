"use client";

import { identity } from "@opaso/identity";
import {
  ContrastToggle,
  LanguageSwitch,
  SiteHeader,
  ThemeToggle,
  useActiveSection,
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
  const pathname = usePathname();
  const onRateCard = pathname.endsWith("/rates");
  // /en or /es: the only page with the landing sections.
  const onLanding = /^\/[a-z]{2}\/?$/.test(pathname);

  // The landing page shows where the practice works; the rate card says it
  // is unlisted (both from the design references). The location's leading
  // dot turns red, as on opa.so; it is decoration, so screen readers skip it.
  const meta = onRateCard ? copy.rates.header.badge : copy.home.header.location;
  const brand = (
    <>
      <Link href={`/${locale}` as Route} className="c-wordmark">
        consulting<span className="c-wordmark-dot">.</span>
        <span className="c-wordmark-sub">opa.so</span>
      </Link>
      <span className="v3-nav-meta">
        {meta.startsWith("● ") ? (
          <>
            <span aria-hidden="true" className="c-nav-dot">
              ●
            </span>
            {meta.slice(1)}
          </>
        ) : (
          meta
        )}
      </span>
    </>
  );

  // Section links everywhere but the rate card, which is unlisted (design
  // reference). On the landing page they jump within it and the section being
  // read is marked as the current location; on the legal pages they lead back
  // to the landing page's sections.
  const { nav } = copy.home.header;
  const sections = onRateCard
    ? []
    : ([
        [nav.practices, landingSectionIds.practices],
        [nav.engagements, landingSectionIds.engagements],
        [nav.process, landingSectionIds.process],
        [nav.contact, landingSectionIds.contact],
      ] as const);
  const active = useActiveSection(
    onLanding ? sections.map(([, id]) => id) : [],
  );
  const anchors = sections.map(([label, id]) => ({
    label,
    href: onLanding ? `#${id}` : `/${locale}#${id}`,
    current: active === id ? ("location" as const) : undefined,
    // Hidden on small screens on every page, not only where it is a "#"
    // link (styles/landing.css).
    className: "c-section-link",
  }));

  const links = [
    ...anchors,
    // Uppercase like the section links beside it (CSS only, so its
    // accessible name stays "opa.so").
    {
      label: "opa.so ↗",
      href: `${identity.sites.personal}/${locale}`,
      className: "c-upper",
    },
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
