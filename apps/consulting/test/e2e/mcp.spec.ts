import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";

import { expect, test } from "@playwright/test";

const run = promisify(execFile);

const initialize = {
  jsonrpc: "2.0",
  id: 1,
  method: "initialize",
  params: {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "e2e", version: "1.0.0" },
  },
};

const headers = {
  "Content-Type": "application/json",
  Accept: "application/json, text/event-stream",
};

test.describe("/mcp (MCP-01, MCP-04)", () => {
  test("answers JSON-RPC with no locale redirect and a JSON-only CSP", async ({
    request,
  }) => {
    const response = await request.post("/mcp", {
      headers,
      data: initialize,
      maxRedirects: 0,
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.result.serverInfo.name).toBe("consulting.opa.so");
    expect(response.headers()["access-control-allow-origin"]).toBe("*");
    expect(response.headers()["content-security-policy"]).toBe(
      "default-src 'none'; frame-ancestors 'none'",
    );
  });

  test("refuses GET: the endpoint is stateless, with no event stream", async ({
    request,
  }) => {
    const response = await request.get("/mcp", { maxRedirects: 0 });
    expect(response.status()).toBe(405);
  });
});

/**
 * The MCP Inspector CLI, headless against the running app (T10.5): the
 * same client developers use, so a transport or protocol change that
 * breaks real clients fails here.
 */
test.describe("MCP Inspector CLI (T10.5)", () => {
  const inspector = path.join(process.cwd(), "node_modules/.bin/mcp-inspector");

  async function inspect(baseURL: string | undefined, ...args: string[]) {
    if (!baseURL) throw new Error("Playwright baseURL is not set");
    const { stdout } = await run(
      inspector,
      ["--cli", `${baseURL}/mcp`, "--transport", "http", ...args],
      { timeout: 60_000 },
    );
    return JSON.parse(stdout) as Record<string, unknown>;
  }

  test("lists the six tools and both resources", async ({ baseURL }) => {
    const tools = (await inspect(baseURL, "--method", "tools/list")) as {
      tools: { name: string }[];
    };
    expect(tools.tools.map((tool) => tool.name).sort()).toEqual([
      "get_booking_link",
      "get_credentials",
      "get_engagement",
      "get_faq",
      "list_engagements",
      "list_practices",
    ]);
    const resources = (await inspect(
      baseURL,
      "--method",
      "resources/list",
    )) as {
      resources: { uri: string }[];
    };
    expect(resources.resources.map((resource) => resource.uri)).toEqual([
      "consulting://en/home",
      "consulting://es/home",
    ]);
  });

  test("calls a tool in Spanish", async ({ baseURL }) => {
    const result = (await inspect(
      baseURL,
      "--method",
      "tools/call",
      "--tool-name",
      "get_booking_link",
      "--tool-arg",
      "locale=es",
    )) as { content: { text: string }[] };
    expect(JSON.parse(result.content[0].text).url).toContain(
      "ai-eng-health-check-es",
    );
  });
});
