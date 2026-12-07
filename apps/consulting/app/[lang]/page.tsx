import type { Metadata } from "next";

import { LandingPage } from "@/app/components/landing/LandingPage";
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
  return <LandingPage locale={localeFromParam((await params).lang)} />;
}
