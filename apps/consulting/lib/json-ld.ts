import type { Locale } from "@opaso/i18n";
import { identity, profileUrls } from "@opaso/identity";

import { content } from "@/content";

/**
 * Structured data for the landing page (SEO-02): the practice as a
 * ProfessionalService, founded by the person opa.so is about. The rate card
 * has none: it is unlisted (ROUTE-04).
 */
export function professionalServiceJsonLd(locale: Locale) {
  const { meta } = content(locale).home;
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "consulting.opa.so",
    url: `${identity.sites.consulting}/${locale}`,
    description: meta.description,
    email: identity.email,
    inLanguage: locale,
    founder: {
      "@type": "Person",
      name: identity.name,
      url: identity.sites.personal,
    },
    areaServed: [
      { "@type": "Country", name: "Spain" },
      { "@type": "Place", name: "European Union" },
      { "@type": "Country", name: "United Kingdom" },
      { "@type": "Country", name: "United States" },
    ],
    availableLanguage: ["en", "es"],
    sameAs: [identity.sites.personal, ...profileUrls],
  };
}

/**
 * JSON for a <script type="application/ld+json">. "<" is escaped so no
 * value can close the script element.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
