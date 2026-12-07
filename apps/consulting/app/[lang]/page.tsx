import type { Metadata } from "next";

import { LandingPage } from "@/app/components/landing/LandingPage";
import { localeFromParam } from "@/lib/i18n";
import { professionalServiceJsonLd, serializeJsonLd } from "@/lib/json-ld";
import { pageMetadata } from "@/lib/metadata";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  return pageMetadata("home", localeFromParam((await params).lang));
}

export default async function HomePage({ params }: PageProps) {
  const locale = localeFromParam((await params).lang);
  return (
    <>
      <script
        type="application/ld+json"
        // Serialized from our own constants, with "<" escaped (lib/json-ld.ts).
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(professionalServiceJsonLd(locale)),
        }}
      />
      <LandingPage locale={locale} />
    </>
  );
}
