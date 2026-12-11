import { localizedPath } from "@opaso/i18n";
import { identity } from "@opaso/identity";
import type { MetadataRoute } from "next";

import { locales } from "@/lib/i18n";

/** Public pages after the locale, with their priority. */
const publicPages = [
  { path: "", priority: 1 },
  { path: "/due-diligence", priority: 0.8 },
] as const;

/**
 * The public pages only: /en and /es, and the due diligence pages, each
 * with its alternates (ROUTE-05, DD-01). The rate card is unlisted and stays
 * out (ROUTE-04, ADR-0008).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${identity.sites.consulting}${path}`;
  return publicPages.flatMap(({ path, priority }) => {
    const languages = Object.fromEntries(
      locales.map((locale) => [locale, url(localizedPath(locale, path))]),
    );
    return locales.map((locale) => ({
      url: url(localizedPath(locale, path)),
      changeFrequency: "monthly" as const,
      priority,
      alternates: { languages },
    }));
  });
}
