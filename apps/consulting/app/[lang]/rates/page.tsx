import type { Metadata } from "next";

import { RateCard } from "@/app/components/rates/RateCard";
import { localeFromParam } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  return pageMetadata("rates", localeFromParam((await params).lang));
}

export default async function RatesPage({ params }: PageProps) {
  const locale = localeFromParam((await params).lang);
  return <RateCard locale={locale} />;
}
