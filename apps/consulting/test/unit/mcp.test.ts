// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { identity } from "@opaso/identity";
import { describe, expect, it } from "vitest";

import {
  content,
  formatPrice,
  landingEngagements,
  partnerRateView,
  rateCardGroups,
} from "@/content";
import { pricing } from "@/content/pricing";
import type { Pricing } from "@/content/schema";
import { booking } from "@/content/site";
import { getEngagement, homeMarkdown, listEngagements } from "@/lib/mcp/data";
import { createMcpServer } from "@/lib/mcp/server";

const locales = ["en", "es"] as const;

async function connect() {
  const server = createMcpServer();
  const client = new Client({ name: "test", version: "1.0.0" });
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverSide), client.connect(clientSide)]);
  return client;
}

/** A tool's JSON payload. */
async function call(
  client: Client,
  name: string,
  args: Record<string, unknown> = {},
) {
  const result = await client.callTool({ name, arguments: args });
  const [first] = result.content as { type: string; text: string }[];
  return { result, data: JSON.parse(first.text) as unknown };
}

/** Narrows away null and undefined, failing the test instead. */
function defined<T>(value: T | null | undefined): T {
  if (value == null) throw new Error("expected a value");
  return value;
}

const withPartnerRate = (enabled: boolean): Pricing => ({
  ...pricing,
  partnerRate: { ...pricing.partnerRate, enabled },
});

describe("MCP server contract (MCP-02)", () => {
  it("lists the six tools, each read-only with a locale argument", async () => {
    const client = await connect();
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name).sort()).toEqual([
      "get_booking_link",
      "get_credentials",
      "get_engagement",
      "get_faq",
      "list_engagements",
      "list_practices",
    ]);
    for (const tool of tools) {
      expect(tool.annotations?.readOnlyHint).toBe(true);
      expect(tool.inputSchema.properties).toHaveProperty("locale");
    }
  });

  it.each(locales)(
    "list_practices (%s): the landing page's three",
    async (locale) => {
      const { data } = await call(await connect(), "list_practices", {
        locale,
      });
      expect(data).toEqual(
        content(locale).home.practices.items.map((item) => ({
          practice: item.practice,
          label: item.label,
          title: item.title,
          summary: item.summary,
          points: item.points,
        })),
      );
    },
  );

  it("defaults to English", async () => {
    const client = await connect();
    const { data } = await call(client, "list_practices");
    expect((data as { title: string }[])[0].title).toBe(
      content("en").home.practices.items[0].title,
    );
  });

  it("rejects a locale that is not en or es", async () => {
    const { result } = await call(await connect(), "get_faq", {
      locale: "fr",
    }).catch((error: Error) => ({ result: { isError: true, error } }));
    expect(result.isError).toBe(true);
  });

  it.each(locales)(
    "list_engagements (%s): every landing row, with its public price",
    async (locale) => {
      const { data } = await call(await connect(), "list_engagements", {
        locale,
      });
      const rows = data as { id: string; name: string; price: string }[];
      expect(rows.map((row) => row.id)).toEqual(
        landingEngagements(locale).map((row) => row.id),
      );
      const onRequest =
        locale === "en" ? "On request (rate card)" : "Bajo petición (tarifas)";
      for (const row of rows) {
        const engagement = defined(
          pricing.engagements.find((item) => item.id === row.id),
        );
        if (engagement.prices.es.kind === "free") {
          expect(row.price).toBe(content(locale).home.engagements.free);
        } else if (engagement.publicPrice) {
          expect(row.price).toContain(
            formatPrice(engagement.prices.es, "es", locale),
          );
        } else {
          expect(row.price).toBe(onRequest);
        }
      }
    },
  );

  it.each(locales)(
    "get_engagement (%s): one row, and an error for an unknown id",
    async (locale) => {
      const client = await connect();
      const { data } = await call(client, "get_engagement", {
        id: "health-check",
        locale,
      });
      expect(data).toMatchObject({
        id: "health-check",
        name: content(locale).engagementNames["health-check"],
      });
      const unknown = await client.callTool({
        name: "get_engagement",
        arguments: { id: "nope", locale },
      });
      expect(unknown.isError).toBe(true);
      expect(JSON.stringify(unknown.content)).toContain("list_engagements");
    },
  );

  it.each(locales)(
    "get_credentials and get_faq (%s): the landing copy",
    async (locale) => {
      const client = await connect();
      const { home } = content(locale);
      const credentials = (await call(client, "get_credentials", { locale }))
        .data as { credentials: unknown[]; caseStudy: { repository: string } };
      expect(credentials.credentials).toEqual(
        home.trackRecord.credentials.map(({ name, detail }) => ({
          name,
          detail,
        })),
      );
      expect(credentials.caseStudy.repository).toBe(
        home.trackRecord.caseStudy.repoUrl,
      );
      const faq = (await call(client, "get_faq", { locale })).data;
      expect(faq).toEqual(
        home.faq.items.map(({ question, answer }) => ({ question, answer })),
      );
    },
  );

  it.each(locales)(
    "get_booking_link (%s): the landing page's Health Check",
    async (locale) => {
      const { data } = await call(await connect(), "get_booking_link", {
        locale,
      });
      expect(data).toEqual({
        engagement: content(locale).engagementNames["health-check"],
        url: booking.healthCheck[locale],
        email: identity.email,
      });
    },
  );

  it.each(locales)(
    "resource consulting://%s/home: the landing page as Markdown",
    async (locale) => {
      const client = await connect();
      const { resources } = await client.listResources();
      expect(resources.map((resource) => resource.uri)).toEqual([
        "consulting://en/home",
        "consulting://es/home",
      ]);
      const { contents } = await client.readResource({
        uri: `consulting://${locale}/home`,
      });
      expect(contents[0]).toMatchObject({ mimeType: "text/markdown" });
      const text = (contents[0] as { text: string }).text;
      expect(text).toContain(`# ${content(locale).home.meta.title}`);
      expect(text).toContain(booking.healthCheck[locale]);
    },
  );
});

describe("data rule (MCP-03, ADR-0011)", () => {
  /** Everything the server can return, in both locales. */
  async function everything(): Promise<string> {
    const client = await connect();
    const parts: string[] = [];
    for (const locale of locales) {
      for (const name of [
        "list_practices",
        "list_engagements",
        "get_credentials",
        "get_faq",
        "get_booking_link",
      ]) {
        parts.push(JSON.stringify((await call(client, name, { locale })).data));
      }
      for (const row of landingEngagements(locale)) {
        parts.push(
          JSON.stringify(
            (await call(client, "get_engagement", { id: row.id, locale })).data,
          ),
        );
      }
      parts.push(homeMarkdown(locale));
    }
    return parts.join("\n");
  }

  /** Strings of a copy object, flattened. */
  function strings(value: unknown): string[] {
    if (typeof value === "string") return [value];
    if (Array.isArray(value)) return value.flatMap(strings);
    if (value && typeof value === "object") {
      return Object.values(value).flatMap(strings);
    }
    return [];
  }

  it("never returns rate card copy or a price the landing page does not show", async () => {
    const output = await everything();
    for (const locale of locales) {
      const landing = JSON.stringify(content(locale).home);
      // Rate card copy the landing page does not share (short labels such
      // as "Free" appear on both, so only sentences count).
      const rateCardOnly = strings(content(locale).rates).filter(
        (text) => text.length >= 24 && !landing.includes(text),
      );
      expect(rateCardOnly.length).toBeGreaterThan(5);
      for (const text of rateCardOnly) expect(output).not.toContain(text);

      // Every rate card price, apart from those the landing page shows.
      const shown = landingEngagements(locale)
        .map((row) => row.price)
        .join("\n");
      // The partner prices sit in the AX Audit row, beside its own.
      const prices = rateCardGroups(locale).flatMap((group) =>
        group.rows.flatMap((row) => [
          ...Object.values(row.prices),
          ...Object.values(row.partner?.prices ?? {}).map(({ now }) => now),
        ]),
      );
      const hidden = [
        ...new Set(prices.filter((price) => !shown.includes(price))),
      ];
      expect(hidden.length).toBeGreaterThan(5);
      for (const price of hidden) expect(output).not.toContain(price);
    }
    expect(output).not.toMatch(/\/rates\b/);
  });

  it("names no rate card module (it reads the landing views only)", () => {
    const dir = path.join(process.cwd(), "lib/mcp");
    for (const file of readdirSync(dir)) {
      const source = readFileSync(path.join(dir, file), "utf8");
      expect(source).not.toMatch(/rateCard|\.rates\b|content\/\w+\/rates/);
    }
  });

  it("returns the partner rate's terms only when switched on, never its prices", () => {
    const { appliesTo } = pricing.partnerRate;
    for (const locale of locales) {
      const on = defined(
        getEngagement(appliesTo, locale, withPartnerRate(true)),
      );
      const partner = defined(partnerRateView(locale, withPartnerRate(true)));
      expect(on.partnerTerms).toEqual({
        description: partner.contactNote,
        conditions: partner.conditions,
      });
      expect(on.partnerRate).toBe(partner.tag);
      const discounted = Object.values(partner.prices).map(
        (price) => price.now,
      );
      const publicPrices = listEngagements(locale, withPartnerRate(true))
        .map((row) => row.price)
        .join("\n");
      for (const price of discounted.filter((p) => !publicPrices.includes(p))) {
        expect(JSON.stringify(on)).not.toContain(price);
      }

      const off = defined(
        getEngagement(appliesTo, locale, withPartnerRate(false)),
      );
      expect(off.partnerTerms).toBeNull();
      expect(off.partnerRate).toBeNull();
      expect(homeMarkdown(locale, withPartnerRate(false))).not.toContain(
        partner.contactNote,
      );
      expect(homeMarkdown(locale, withPartnerRate(true))).toContain(
        partner.contactNote,
      );
    }
  });
});
