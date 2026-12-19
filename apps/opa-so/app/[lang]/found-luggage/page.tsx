import { MarkdownArticle } from "@opaso/ui/markdown";
import type { Metadata } from "next";
import { defaultUrlTransform } from "react-markdown";

import { ContentPageShell } from "@/app/components/ContentPageShell";
import { FoundLuggageNotifier } from "@/app/components/FoundLuggageNotifier";
import { loadContentPage } from "@/lib/content";
import { contentPageMetadata } from "@/lib/content-metadata";
import { getLocaleFromParams } from "@/lib/i18n";

// Unlisted page: reachable only via the QR code on the luggage tag, not
// linked from any nav or footer, and excluded from the sitemap (see
// app/sitemap.ts). /lost-luggage redirects here — that was the
// original path, but the page is addressed to whoever *found* the bag.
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
  return contentPageMetadata(getLocaleFromParams({ lang }), "found-luggage", {
    robots: { index: false, follow: false },
  });
}

interface PageProps {
  params: Promise<{ lang: string }>;
}

// react-markdown's default URL sanitizer only allows http(s)/mailto/irc(s)/xmpp
// and strips everything else (including tel:), so the phone contact link
// needs an explicit allowance here.
function urlTransform(url: string): string {
  return url.startsWith("tel:") ? url : defaultUrlTransform(url);
}

export default async function FoundLuggagePage({ params }: PageProps) {
  const { lang } = await params;
  const locale = getLocaleFromParams({ lang });

  const { data, content } = loadContentPage(locale, "found-luggage");

  return (
    <ContentPageShell>
      <FoundLuggageNotifier locale={locale} />
      <MarkdownArticle
        title={data.title}
        description={data.description}
        urlTransform={urlTransform}
      >
        {content}
      </MarkdownArticle>
    </ContentPageShell>
  );
}
