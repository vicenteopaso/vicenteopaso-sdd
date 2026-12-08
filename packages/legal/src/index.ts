import type { Locale } from "@opaso/i18n";
import fs from "fs";
import matter from "gray-matter";
import path from "path";
import { z } from "zod";

/**
 * The legal pages. One markdown source per locale, in this package's
 * content/<locale>/<slug>.md; opa.so and consulting.opa.so each render them
 * on their own domain (OPA-05). A change here marks both apps affected, so
 * both redeploy.
 */
export const LEGAL_SLUGS = [
  "privacy-policy",
  "cookie-policy",
  "accessibility",
  "technical-governance",
] as const;

export type LegalSlug = (typeof LEGAL_SLUGS)[number];

const legalSlugs = new Set<string>(LEGAL_SLUGS);

export const isLegalSlug = (value: string): value is LegalSlug =>
  legalSlugs.has(value);

const frontmatterSchema = z.object({
  name: z.string().min(1),
  title: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().min(1),
});

export interface LegalPage {
  data: z.infer<typeof frontmatterSchema>;
  content: string;
}

/**
 * The content folder, found through the app's node_modules: the pages are
 * prerendered (force-static), so it is read at build time from the app's
 * working directory, where pnpm links this package. import.meta.url would
 * point into the bundler's output instead.
 */
export function legalContentDir(root: string = process.cwd()): string {
  return path.join(root, "node_modules", "@opaso", "legal", "content");
}

/**
 * Reads and validates content/<locale>/<slug>.md. Throws, failing the build,
 * if the file is missing or its frontmatter lacks a required field. Error
 * messages name the package-relative path, never the absolute one.
 */
export function loadLegalPage(
  locale: Locale,
  slug: LegalSlug,
  contentDir: string = legalContentDir(),
): LegalPage {
  const relativePath = path.posix.join("content", locale, `${slug}.md`);

  let source: string;
  try {
    source = fs.readFileSync(
      path.join(contentDir, locale, `${slug}.md`),
      "utf8",
    );
  } catch (error) {
    throw new Error(`Failed to read legal page ${relativePath}`, {
      cause: error,
    });
  }

  const { data, content } = matter(source);
  const result = frontmatterSchema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `${issue.path.join(".") || "(root)"} — ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid frontmatter in ${relativePath}: ${issues}`);
  }
  if (result.data.slug !== slug) {
    throw new Error(
      `Frontmatter slug "${result.data.slug}" does not match ${relativePath}`,
    );
  }

  return { data: result.data, content };
}
