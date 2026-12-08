import { MarkdownArticle } from "@opaso/ui/markdown";
import type { Metadata } from "next";

import { ContentPageShell } from "@/app/components/ContentPageShell";
import { loadContentPage } from "@/lib/content";
import { contentPageMetadata } from "@/lib/content-metadata";
import { getLocaleFromParams } from "@/lib/i18n";

export const dynamic = "force-static";

export async function generateStaticParams() {
  return [{ lang: "en" }, { lang: "es" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return contentPageMetadata(
    getLocaleFromParams({ lang }),
    "technical-governance",
  );
}

interface PageProps {
  params: Promise<{ lang: string }>;
}

export default async function TechnicalGovernancePage({ params }: PageProps) {
  const { lang } = await params;
  const locale = getLocaleFromParams({ lang });

  const { data, content } = loadContentPage(locale, "technical-governance");

  return (
    <ContentPageShell>
      <MarkdownArticle title={data.title} description={data.description}>
        {content}
      </MarkdownArticle>
    </ContentPageShell>
  );
}
