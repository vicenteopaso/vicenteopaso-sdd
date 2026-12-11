import { type Locale, locales } from "@opaso/i18n";

import { localeFromParam } from "@/lib/i18n";
import { createOgImage, ogSize } from "@/lib/og-image";

// One image per locale, rendered at build time and served from the CDN.
export const dynamicParams = false;
export function generateStaticParams(): { lang: Locale }[] {
  return locales.map((lang) => ({ lang }));
}

export const size = ogSize;
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  return createOgImage("dueDiligence", localeFromParam((await params).lang));
}
