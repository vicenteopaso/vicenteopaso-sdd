import type { Metadata } from "next";

import { PlaceholderHeading } from "@/app/components/PlaceholderHeading";
import { localeFromParam } from "@/lib/i18n";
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
  return <PlaceholderHeading page="home" locale={locale} />;
}
