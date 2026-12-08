"use client";

import {
  ContrastToggle,
  type HeaderLink,
  LanguageSwitch,
  SiteHeader,
  ThemeToggle,
  useActiveSection,
  useLocale,
} from "@opaso/ui";
import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { consultingUrl } from "@/lib/consulting";
import { logWarning } from "@/lib/error-logging";
import { useTranslations } from "@/lib/i18n";

import { GitHubIcon } from "./icons";

const imageCacheVersion = process.env.NEXT_PUBLIC_IMAGES_CACHE_DATE;
const imageCacheSuffix = imageCacheVersion ? `?v=${imageCacheVersion}` : "";
const DARK_LOGO = `/assets/images/logo_dark.png${imageCacheSuffix}`;
const LIGHT_LOGO = `/assets/images/logo.png${imageCacheSuffix}`;
const REPO_URL = "https://github.com/vicenteopaso/vicenteopaso-sdd";

const warnNotSaved = (component: string) => () =>
  logWarning("Preference could not be saved; it applies to this page only", {
    component,
    action: "writePreference",
  });

/** opa.so's header: the shared shell (@opaso/ui) with opa.so's content. */
export function BrutalistNav() {
  const pathname = usePathname();
  const { locale } = useLocale();
  const t = useTranslations();

  // On the home page, CONTACT is marked as the current location once the
  // contact section reaches the reading line, and ABOUT gives way to it.
  const onHome = pathname === `/${locale}`;
  const readingContact =
    useActiveSection(onHome ? ["contact"] : []) === "contact";

  const isActive = (href: string): HeaderLink["current"] => {
    if (!pathname) return false;
    if (href.endsWith("#contact")) return readingContact && "location";
    if (href === `/${locale}`) return onHome && !readingContact;
    return pathname.startsWith(href);
  };

  const navLinks: HeaderLink[] = [
    { label: t("nav.about"), href: `/${locale}` },
    { label: t("nav.cv"), href: `/${locale}/cv` },
    { label: t("nav.contact"), href: `/${locale}#contact` },
  ].map((link) => ({ ...link, current: isActive(link.href) }));
  // The consulting site (OPA-02): wide screens only, as the narrow header
  // has no room; the footer and What I do link to it there.
  navLinks.push({
    label: t("nav.consulting"),
    href: consultingUrl(locale, "nav"),
    current: false,
    className: "v3-nav-link--wide",
  });

  const brand = (
    <>
      <Link
        href={`/${locale}` as Route}
        className="v3-nav-logo"
        aria-label={t("nav.brand")}
      >
        {/* Both variants render; CSS shows the one matching the theme
            class next-themes sets on <html> before paint, so the logo
            is right on first paint, before hydration. Eager but not
            preloaded at high priority: one of the two is always hidden,
            and neither is the LCP element, so high priority only
            competed with the real LCP image (Modern Web Guidance,
            optimize-image-priority). */}
        <Image
          src={DARK_LOGO}
          alt=""
          width={40}
          height={40}
          loading="eager"
          className="v3-nav-logo-img v3-nav-logo-img--dark"
        />
        <Image
          src={LIGHT_LOGO}
          alt=""
          width={40}
          height={40}
          loading="eager"
          className="v3-nav-logo-img v3-nav-logo-img--light"
        />
      </Link>
      <span className="v3-nav-meta">{t("nav.version")}</span>
      <span className="v3-nav-meta">—</span>
      <span className="v3-nav-meta v3-accent-text">{t("nav.location")}</span>
    </>
  );

  const controls = (
    <>
      <LanguageSwitch
        locale={locale}
        names={{ en: t("language.en"), es: t("language.es") }}
        label={t("nav.switchLanguage")}
      />
      <span className="v3-nav-sep">·</span>
      <ThemeToggle
        label={t("nav.themeToggle")}
        onSaveFailure={warnNotSaved("ThemeToggle")}
      />
      <span aria-hidden="true" className="v3-nav-sep">
        ·
      </span>
      <a
        href={REPO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="v3-nav-icon-link"
        aria-label={t("nav.sourceCode")}
      >
        <GitHubIcon className="v3-nav-icon" />
      </a>
      <ContrastToggle
        label={t("nav.highContrast")}
        onSaveFailure={warnNotSaved("ContrastToggle")}
      />
    </>
  );

  return (
    <SiteHeader
      brand={brand}
      navLabel={t("nav.mainLabel")}
      links={navLinks}
      controls={controls}
    />
  );
}
