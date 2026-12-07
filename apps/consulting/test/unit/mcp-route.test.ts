// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

import { clientIp, createRateLimiter } from "@/lib/rate-limit";

const rpc = (body: unknown, ip = "203.0.113.7") =>
  new Request("https://consulting.opa.so/mcp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "x-forwarded-for": `${ip}, 10.0.0.1`,
    },
    body: JSON.stringify(body),
  });

const initialize = {
  jsonrpc: "2.0",
  id: 1,
  method: "initialize",
  params: {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "test", version: "1.0.0" },
  },
};

async function route() {
  vi.resetModules();
  return import("@/app/mcp/route");
}

afterEach(() => {
  vi.doUnmock("@/lib/mcp/server");
  vi.restoreAllMocks();
});

describe("/mcp route (MCP-01, MCP-04)", () => {
  it("answers initialize with JSON, CORS headers and no caching", async () => {
    const { POST } = await route();
    const response = await POST(rpc(initialize));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(response.headers.get("access-control-allow-origin")).toBe("*");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("mcp-session-id")).toBeNull();
    const body = await response.json();
    expect(body.result.serverInfo.name).toBe("consulting.opa.so");
    expect(body.result.capabilities).toHaveProperty("tools");
    expect(body.result.capabilities).toHaveProperty("resources");
  });

  it("calls a tool without a session (stateless)", async () => {
    const { POST } = await route();
    const response = await POST(
      rpc({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/call",
        params: { name: "get_faq", arguments: { locale: "es" } },
      }),
    );
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.result.content[0].type).toBe("text");
  });

  it("limits each client IP to 60 requests a minute", async () => {
    const { POST } = await route();
    for (let i = 0; i < 60; i++) {
      expect((await POST(rpc(initialize, "198.51.100.1"))).status).toBe(200);
    }
    const limited = await POST(rpc(initialize, "198.51.100.1"));
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get("retry-after"))).toBeGreaterThan(0);
    expect(limited.headers.get("access-control-allow-origin")).toBe("*");
    // Another client is unaffected.
    expect((await POST(rpc(initialize, "198.51.100.2"))).status).toBe(200);
  });

  it("answers the CORS preflight with POST and the MCP headers only", async () => {
    const { OPTIONS } = await route();
    const response = OPTIONS();
    expect(response.status).toBe(204);
    expect(response.headers.get("access-control-allow-methods")).toBe(
      "POST, OPTIONS",
    );
    expect(response.headers.get("access-control-allow-headers")).toContain(
      "Mcp-Protocol-Version",
    );
    expect(response.headers.get("access-control-allow-credentials")).toBeNull();
  });

  it("refuses GET and DELETE: no event stream, no sessions", async () => {
    const { GET, DELETE } = await route();
    for (const handler of [GET, DELETE]) {
      const response = handler();
      expect(response.status).toBe(405);
      expect(response.headers.get("allow")).toBe("POST, OPTIONS");
    }
  });

  it("logs a failure without the request's tool arguments", async () => {
    vi.doMock("@/lib/mcp/server", () => ({
      createMcpServer: () => {
        throw new Error("boom");
      },
    }));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const { POST } = await route();
    const response = await POST(
      rpc({
        jsonrpc: "2.0",
        id: 3,
        method: "tools/call",
        params: { name: "get_faq", arguments: { locale: "secret-value" } },
      }),
    );
    // The server cannot even be built: a generic 500, logged without the body.
    expect(response.status).toBe(500);
    expect((await response.json()).error.message).toBe("Internal server error");
    expect(log).toHaveBeenCalledWith("MCP request failed:", "boom");
    for (const call of log.mock.calls) {
      expect(JSON.stringify(call)).not.toContain("secret-value");
    }
  });
});

describe("rate limiter", () => {
  it("opens a new window after the old one ends", () => {
    let now = 0;
    const check = createRateLimiter({
      limit: 2,
      windowMs: 1000,
      now: () => now,
    });
    expect(check("a").allowed).toBe(true);
    expect(check("a").allowed).toBe(true);
    expect(check("a")).toEqual({ allowed: false, retryAfterSeconds: 1 });
    now = 1000;
    expect(check("a").allowed).toBe(true);
  });

  it("drops expired windows once it tracks many clients", () => {
    let now = 0;
    const check = createRateLimiter({ limit: 1, windowMs: 10, now: () => now });
    for (let i = 0; i < 9_999; i++) check(`ip-${i}`);
    now = 15;
    check("ip-live");
    now = 20;
    expect(check("ip-new").allowed).toBe(true);
    // ip-0's window had expired and was dropped: it starts afresh.
    expect(check("ip-0").allowed).toBe(true);
    // ip-live's window is still open: pruning kept its count.
    expect(check("ip-live").allowed).toBe(false);
  });

  it("reads the first forwarded IP, then x-real-ip", () => {
    expect(
      clientIp(new Headers({ "x-forwarded-for": "1.1.1.1, 2.2.2.2" })),
    ).toBe("1.1.1.1");
    expect(clientIp(new Headers({ "x-real-ip": "3.3.3.3" }))).toBe("3.3.3.3");
    expect(clientIp(new Headers())).toBe("unknown");
  });
});
