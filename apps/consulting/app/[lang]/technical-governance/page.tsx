import type { Metadata } from "next";

import { LegalPage, legalPageMetadata } from "@/app/components/legal/LegalPage";
import { localeFromParam } from "@/lib/i18n";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  return legalPageMetadata(
    "technical-governance",
    localeFromParam((await params).lang),
  );
}

export default async function Page({ params }: PageProps) {
  const locale = localeFromParam((await params).lang);
  return <LegalPage slug="technical-governance" locale={locale} />;
}
