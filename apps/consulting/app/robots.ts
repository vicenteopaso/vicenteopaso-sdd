import { identity } from "@opaso/identity";
import type { MetadataRoute } from "next";

/**
 * Everything may be crawled. The rate card is not disallowed on purpose: a
 * crawler has to read it to see its noindex (ADR-0008).
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${identity.sites.consulting}/sitemap.xml`,
  };
}
