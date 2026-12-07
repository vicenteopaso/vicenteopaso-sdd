import type { Locale } from "@opaso/i18n";
import { identity } from "@opaso/identity";

import { content, landingEngagements, partnerRateView } from "@/content";
import { pricing as sitePricing } from "@/content/pricing";
import type { Pricing } from "@/content/schema";
import { booking } from "@/content/site";

/**
 * What the public MCP server returns (MCP-02), under the data rule of
 * ADR-0011 (MCP-03): only what the public landing page shows. Every value
 * comes from the landing views (`content(locale).home`, `landingEngagements`,
 * `partnerRateView`); nothing reads the rate card's copy, table or terms.
 * Tools return these plain objects; app/mcp/route.ts only serialises them.
 */

/** The price an engagement shows when it has no public "from" price. */
const onRequest: Record<Locale, string> = {
  en: "On request (rate card)",
  es: "Bajo petición (tarifas)",
};

export function listPractices(locale: Locale) {
  return content(locale).home.practices.items.map((item) => ({
    practice: item.practice,
    label: item.label,
    title: item.title,
    summary: item.summary,
    points: item.points,
  }));
}

/**
 * The landing page's engagements. Prices: "Free", the Spain "from" price
 * for engagements with a public price, "On request (rate card)" otherwise.
 */
export function listEngagements(locale: Locale, data: Pricing = sitePricing) {
  const copy = content(locale).home.engagements;
  return landingEngagements(locale, data).map((row) => {
    const engagement = data.engagements.find((item) => item.id === row.id);
    const isPublic =
      engagement?.publicPrice === true || engagement?.prices.es.kind === "free";
    return {
      id: row.id,
      name: row.name,
      group: copy.groups[row.group],
      duration: row.duration,
      outcome: row.outcome,
      price: isPublic ? row.price : onRequest[locale],
      partnerRate: row.partnerTag,
    };
  });
}

/**
 * One engagement, with the partner rate's description and terms when it is
 * switched on and applies to it. Never the partner rate's prices.
 */
export function getEngagement(
  id: string,
  locale: Locale,
  data: Pricing = sitePricing,
) {
  const row = listEngagements(locale, data).find((item) => item.id === id);
  if (!row) return null;
  const partner = partnerRateView(locale, data);
  return {
    ...row,
    partnerTerms:
      partner?.appliesTo === id
        ? { description: partner.contactNote, conditions: partner.conditions }
        : null,
  };
}

export function getCredentials(locale: Locale) {
  const { trackRecord } = content(locale).home;
  return {
    credentials: trackRecord.credentials.map(({ name, detail }) => ({
      name,
      detail,
    })),
    caseStudy: {
      summary: trackRecord.caseStudy.intro,
      stack: trackRecord.caseStudy.stack,
      repository: trackRecord.caseStudy.repoUrl,
    },
  };
}

export function getFaq(locale: Locale) {
  return content(locale).home.faq.items.map(({ question, answer }) => ({
    question,
    answer,
  }));
}

/** The landing page's booking link: the free Health Check (BOOK-01). */
export function getBookingLink(locale: Locale) {
  const name = content(locale).engagementNames["health-check"];
  return {
    engagement: name,
    url: booking.healthCheck[locale],
    email: identity.email,
  };
}

/**
 * consulting://{locale}/home: the landing page as Markdown, from the same
 * views as the tools.
 */
export function homeMarkdown(locale: Locale, data: Pricing = sitePricing) {
  const { home } = content(locale);
  const section = (index: number) => home.contents.items[index].title;
  const booking = getBookingLink(locale);
  const partner = partnerRateView(locale, data);
  const lines = [
    `# ${home.meta.title}`,
    "",
    home.meta.description,
    "",
    `${identity.sites.consulting}/${locale}`,
    "",
    `## ${section(1)}`,
    "",
    ...listPractices(locale).flatMap((item) => [
      `### ${item.title}`,
      "",
      item.summary,
      "",
      ...item.points.map((point) => `- ${point}`),
      "",
    ]),
    `## ${section(2)}`,
    "",
    ...listEngagements(locale, data).map(
      (row) =>
        `- **${row.name}** (${row.duration}, ${row.price}${row.partnerRate ? `, ${row.partnerRate}` : ""}): ${row.outcome}`,
    ),
    "",
    home.engagements.footnote,
    "",
    ...(partner
      ? [
          `### ${home.engagements.partnerTermsSummary}`,
          "",
          partner.contactNote,
          "",
          ...partner.conditions.map((condition) => `- ${condition}`),
          "",
        ]
      : []),
    `## ${section(3)}`,
    "",
    ...home.process.steps.map(
      (step) => `${step.number}. **${step.title}**: ${step.detail}`,
    ),
    "",
    `## ${section(4)}`,
    "",
    ...getCredentials(locale).credentials.map(
      (credential) => `- **${credential.name}**: ${credential.detail}`,
    ),
    "",
    `## ${section(5)}`,
    "",
    ...getFaq(locale).flatMap((item) => [
      `### ${item.question}`,
      "",
      item.answer,
      "",
    ]),
    `## ${section(6)}`,
    "",
    `- ${booking.engagement}: ${booking.url}`,
    `- ${booking.email}`,
    "",
  ];
  return lines.join("\n");
}
