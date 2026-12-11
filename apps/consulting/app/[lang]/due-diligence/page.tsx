import type { Metadata } from "next";

import { DueDiligencePage } from "@/app/components/due-diligence/DueDiligencePage";
import { localeFromParam } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  return pageMetadata("dueDiligence", localeFromParam((await params).lang));
}

export default async function DueDiligenceRoute({ params }: PageProps) {
  const locale = localeFromParam((await params).lang);
  return <DueDiligencePage locale={locale} />;
}
