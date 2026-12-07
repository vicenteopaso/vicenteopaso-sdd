import { type Locale, localizedAlternates } from "@opaso/i18n";
import { identity } from "@opaso/identity";
import type { Metadata } from "next";

import { placeholder, type PlaceholderPage } from "@/content/placeholder";

const paths: Record<PlaceholderPage, string> = { home: "", rates: "/rates" };

/**
 * Title, description and hreflang alternates for a page (ROUTE-03). The
 * rate card is unlisted (ROUTE-04): noindex, nofollow, and no alternates
 * that would advertise it.
 */
export function pageMetadata(page: PlaceholderPage, locale: Locale): Metadata {
  const { title, description } = placeholder[page];
  const base: Metadata = {
    metadataBase: new URL(identity.sites.consulting),
    title,
    description,
  };
  if (page === "rates") {
    return { ...base, robots: { index: false, follow: false } };
  }
  return { ...base, alternates: localizedAlternates(locale, paths[page]) };
}
