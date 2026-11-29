import { type Locale, locales } from "../../lib/i18n/locales";
import { createHomeOgImage, getOgHomeSize } from "../../lib/og-home-image";

export const runtime = "nodejs";

// Cache forever — invalidation is handled by bumping NEXT_PUBLIC_OG_CACHE_DATE
// (see ogCacheVersion in lib/seo.ts), which is appended to the image URL as a
// version query string.
export const revalidate = false;

// Without this the route has no static params, so Next marks it dynamic and
// every crawler hit re-renders it in a Vercel Function (Satori + PNG encode).
// Prerendering one image per locale at build time serves it from the CDN.
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const size = getOgHomeSize();

export const contentType = "image/png";

type Props = {
  params: Promise<{ lang: Locale }>;
};

export default async function Image({ params }: Props) {
  const { lang } = await params;
  return createHomeOgImage(lang, "dark");
}
