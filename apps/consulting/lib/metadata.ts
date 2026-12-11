import {
  type Locale,
  locales,
  localizedAlternates,
  localizedPath,
  ogLocale,
} from "@opaso/i18n";
import { identity } from "@opaso/identity";
import type { Metadata } from "next";

import { content } from "@/content";

type Page = "home" | "rates" | "dueDiligence";

/** Each page's path after the locale. */
const pagePaths: Record<Page, string> = {
  home: "",
  rates: "/rates",
  dueDiligence: "/due-diligence",
};

/**
 * Title, description and hreflang alternates for a page (ROUTE-03). Share
 * previews get their own title and description (`meta.social`), so the card
 * text adds to the image instead of repeating it (CONSULT-17). The
 * rate card is unlisted (ROUTE-04): noindex, nofollow, and no alternates
 * that would advertise it.
 */
export function pageMetadata(page: Page, locale: Locale): Metadata {
  const { title, description, social } = content(locale)[page].meta;
  const base: Metadata = {
    metadataBase: new URL(identity.sites.consulting),
    title,
    description,
    // The image comes from the route's opengraph-image.tsx (SEO-01).
    openGraph: {
      type: "website",
      siteName: "consulting.opa.so",
      locale: ogLocale[locale],
      alternateLocale: locales
        .filter((other) => other !== locale)
        .map((other) => ogLocale[other]),
      url: localizedPath(locale, pagePaths[page]),
      title: social.title,
      description: social.description,
    },
    twitter: {
      card: "summary_large_image",
      title: social.title,
      description: social.description,
    },
  };
  if (page === "rates") {
    return { ...base, robots: { index: false, follow: false } };
  }
  return { ...base, alternates: localizedAlternates(locale, pagePaths[page]) };
}
