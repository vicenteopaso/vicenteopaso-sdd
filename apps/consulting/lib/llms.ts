import { identity } from "@opaso/identity";

import { content, landingEngagements } from "@/content";
import { booking } from "@/content/site";

/**
 * /llms.txt (ROUTE-05): the landing page's facts for AI agents, built from
 * the content model so it never drifts from the page. Only what the public
 * landing page shows: no rate card link or rate card prices (ROUTE-04).
 */
export function llmsTxt(): string {
  const { home } = content("en");
  const site = identity.sites.consulting;
  const lines = [
    `# ${home.meta.title}`,
    "",
    `> ${home.meta.description}`,
    "",
    `Independent practice of ${identity.name} (${identity.sites.personal}). Advisory engagements: fixed scope, fixed price, read-only access.`,
    "",
    "## Pages",
    "",
    `- [English](${site}/en)`,
    `- [Spanish](${site}/es)`,
    `- [${content("en").dueDiligence.meta.title}](${site}/en/due-diligence) (also [in Spanish](${site}/es/due-diligence))`,
    "",
    "## Practices",
    "",
    ...home.practices.items.map((item) => `- ${item.title}: ${item.summary}`),
    "",
    "## Engagements",
    "",
    ...landingEngagements("en").map(
      (row) => `- ${row.name} (${row.duration}, ${row.price}): ${row.outcome}`,
    ),
    "",
    home.engagements.footnote,
    "",
    "## MCP",
    "",
    `- Endpoint: ${site}/mcp (Streamable HTTP, read-only, no auth)`,
    "- Tools: list_practices, list_engagements, get_engagement, get_credentials, get_faq, get_booking_link (each takes locale: en or es)",
    "- Resources: consulting://en/home, consulting://es/home",
    "",
    "## Contact",
    "",
    `- Book a free Health Check: ${booking.healthCheck.en}`,
    `- Email: ${identity.email}`,
    `- About ${identity.name}: ${identity.sites.personal}`,
    "",
  ];
  return lines.join("\n");
}
