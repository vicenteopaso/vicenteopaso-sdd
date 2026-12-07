import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { locales } from "@opaso/i18n";
import { z } from "zod";

import {
  getBookingLink,
  getCredentials,
  getEngagement,
  getFaq,
  homeMarkdown,
  listEngagements,
  listPractices,
} from "./data";

/** Read-only, closed-world tools: the hints MCP clients show (MCP-04). */
const readOnly = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

const locale = z
  .enum(locales)
  .default("en")
  .describe('Language of the answer: "en" or "es". Defaults to "en".');

/** A tool result: the data as JSON text, which every MCP client reads. */
function json(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}

/**
 * consulting.opa.so's public MCP server (MCP-01, MCP-02): six read-only
 * tools and one resource per locale, all from the landing page's content
 * (MCP-03, ADR-0011). A new server per request: the endpoint is stateless.
 */
export function createMcpServer() {
  const server = new McpServer(
    { name: "consulting.opa.so", version: "1.0.0" },
    {
      instructions:
        'Vicente Opaso\'s AI-native engineering consultancy. Read-only facts from the public landing page at https://consulting.opa.so: practices, engagements with their public prices, credentials, FAQ and the booking link. Every tool takes locale "en" or "es".',
    },
  );

  server.registerTool(
    "list_practices",
    {
      title: "List practices",
      description: "The consultancy's three practices and what each covers.",
      inputSchema: { locale },
      annotations: readOnly,
    },
    async (args) => json(listPractices(args.locale)),
  );

  server.registerTool(
    "list_engagements",
    {
      title: "List engagements",
      description:
        'Every engagement on the landing page: duration, outcome and public price ("from" the Spain price, or on request).',
      inputSchema: { locale },
      annotations: readOnly,
    },
    async (args) => json(listEngagements(args.locale)),
  );

  server.registerTool(
    "get_engagement",
    {
      title: "Get an engagement",
      description:
        "One engagement by id (from list_engagements), with the partner rate's terms when they apply.",
      inputSchema: {
        id: z
          .string()
          .min(1)
          .max(64)
          .describe("Engagement id, e.g. health-check"),
        locale,
      },
      annotations: readOnly,
    },
    async (args) => {
      const engagement = getEngagement(args.id, args.locale);
      if (!engagement) {
        return {
          isError: true,
          content: [
            {
              type: "text" as const,
              text: "Unknown engagement id. Call list_engagements for the ids.",
            },
          ],
        };
      }
      return json(engagement);
    },
  );

  server.registerTool(
    "get_credentials",
    {
      title: "Get credentials",
      description:
        "Vicente Opaso's track record: credentials and this site as a case study.",
      inputSchema: { locale },
      annotations: readOnly,
    },
    async (args) => json(getCredentials(args.locale)),
  );

  server.registerTool(
    "get_faq",
    {
      title: "Get the FAQ",
      description: "Frequently asked questions and their answers.",
      inputSchema: { locale },
      annotations: readOnly,
    },
    async (args) => json(getFaq(args.locale)),
  );

  server.registerTool(
    "get_booking_link",
    {
      title: "Get the booking link",
      description:
        "Where to book the free Health Check, and the email to write to instead.",
      inputSchema: { locale },
      annotations: readOnly,
    },
    async (args) => json(getBookingLink(args.locale)),
  );

  for (const lang of locales) {
    const uri = `consulting://${lang}/home`;
    server.registerResource(
      `home-${lang}`,
      uri,
      {
        title:
          lang === "en" ? "Landing page (English)" : "Landing page (Spanish)",
        description: "The consulting.opa.so landing page as Markdown.",
        mimeType: "text/markdown",
      },
      async () => ({
        contents: [
          { uri, mimeType: "text/markdown", text: homeMarkdown(lang) },
        ],
      }),
    );
  }

  return server;
}
