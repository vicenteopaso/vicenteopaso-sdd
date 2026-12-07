import { localizedPath } from "@opaso/i18n";
import { identity } from "@opaso/identity";
import type { MetadataRoute } from "next";

import { locales } from "@/lib/i18n";

/**
 * The public pages only: /en and /es, each with its alternate (ROUTE-05).
 * The rate card is unlisted and stays out (ROUTE-04, ADR-0008).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${identity.sites.consulting}${path}`;
  const languages = Object.fromEntries(
    locales.map((locale) => [locale, url(localizedPath(locale))]),
  );
  return locales.map((locale) => ({
    url: url(localizedPath(locale)),
    changeFrequency: "monthly",
    priority: 1,
    alternates: { languages },
  }));
}
