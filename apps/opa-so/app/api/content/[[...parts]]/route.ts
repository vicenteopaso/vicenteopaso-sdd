import { isLegalSlug, legalContentDir } from "@opaso/legal";
import fs from "fs";
import { NextResponse } from "next/server";
import path from "path";

import { loadContentPage } from "@/lib/content";
import { isContentSlug } from "@/lib/content-slugs";
import { logError } from "@/lib/error-logging";
import { isValidLocale } from "@/lib/i18n";

export const dynamic = "force-static";

type Params = {
  parts?: string[];
};

export async function GET(
  _request: Request,
  context: { params: Promise<Params> },
) {
  const { parts } = await context.params;

  if (!parts || parts.length === 0 || parts.length > 2) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const [first, second] = parts;
  const lang = parts.length === 2 ? first : "en";
  const slug = parts.length === 2 ? second : first;

  if (!slug || !isContentSlug(slug)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (!isValidLocale(lang)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const contentDir = isLegalSlug(slug)
    ? legalContentDir()
    : path.join(process.cwd(), "content");
  const filePath = path.join(contentDir, lang, `${slug}.md`);

  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const { data, content } = loadContentPage(lang, slug);

    return NextResponse.json({
      title: data.title,
      body: content,
    });
  } catch (error) {
    logError(error, {
      component: "api-content-route",
      action: "GET",
      metadata: { lang, slug },
    });

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
