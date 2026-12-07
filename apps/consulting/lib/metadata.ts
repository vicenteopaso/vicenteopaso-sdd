import { type Locale, localizedAlternates } from "@opaso/i18n";
import { identity } from "@opaso/identity";
import type { Metadata } from "next";

import { content } from "@/content";

type Page = "home" | "rates";

const paths: Record<Page, string> = { home: "", rates: "/rates" };

/**
 * Title, description and hreflang alternates for a page (ROUTE-03). The
 * rate card is unlisted (ROUTE-04): noindex, nofollow, and no alternates
 * that would advertise it.
 */
export function pageMetadata(page: Page, locale: Locale): Metadata {
  const { title, description } = content(locale)[page].meta;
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
