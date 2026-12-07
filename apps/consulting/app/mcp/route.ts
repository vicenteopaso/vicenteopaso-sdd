import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";

import { createMcpServer } from "@/lib/mcp/server";
import { clientIp, createRateLimiter } from "@/lib/rate-limit";

/**
 * The public MCP endpoint (MCP-01): Streamable HTTP, stateless, JSON
 * responses. No auth and no writes; tool arguments are never logged
 * (MCP-04). See ADR-0011.
 */

export const dynamic = "force-dynamic";

/** 60 requests a minute per client IP (MCP-04). */
const checkRateLimit = createRateLimiter({ limit: 60, windowMs: 60_000 });

/**
 * CORS as wide as a public, credential-free endpoint needs: any origin may
 * POST JSON-RPC, with the MCP headers; no cookies (MCP-04).
 */
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id",
  "Access-Control-Max-Age": "86400",
} as const;

function withCors(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(corsHeaders)) {
    headers.set(key, value);
  }
  headers.set("Cache-Control", "no-store");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function jsonRpcError(status: number, message: string, extra?: HeadersInit) {
  return withCors(
    new Response(
      JSON.stringify({
        jsonrpc: "2.0",
        error: { code: -32000, message },
        id: null,
      }),
      {
        status,
        headers: { "Content-Type": "application/json", ...extra },
      },
    ),
  );
}

export async function POST(request: Request): Promise<Response> {
  const limit = checkRateLimit(clientIp(request.headers));
  if (!limit.allowed) {
    return jsonRpcError(429, "Too many requests", {
      "Retry-After": String(limit.retryAfterSeconds),
    });
  }

  let server: ReturnType<typeof createMcpServer> | undefined;
  try {
    server = createMcpServer();
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });
    await server.connect(transport);
    return withCors(await transport.handleRequest(request));
  } catch (error) {
    // The message only: never the request body, so no tool arguments
    // reach the logs (MCP-04). Vercel's function logs are the only sink:
    // consulting has no Sentry (spec: no third-party scripts or env vars).
    // eslint-disable-next-line no-console
    console.error("MCP request failed:", (error as Error).message);
    return jsonRpcError(500, "Internal server error");
  } finally {
    await server?.close();
  }
}

/** Stateless: no server-sent event stream and no sessions to end. */
function methodNotAllowed(): Response {
  return withCors(
    new Response(null, { status: 405, headers: { Allow: "POST, OPTIONS" } }),
  );
}

export const GET = methodNotAllowed;
export const DELETE = methodNotAllowed;

export function OPTIONS(): Response {
  return withCors(new Response(null, { status: 204 }));
}
