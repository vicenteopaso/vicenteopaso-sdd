/**
 * Per-IP rate limiting for the MCP endpoint (MCP-04): a fixed window per
 * client, held in memory. Best effort, as on opa.so's contact form: each
 * function instance counts on its own, which is enough to blunt a single
 * client looping on the endpoint. No IP is logged or stored beyond the
 * window.
 */

export type RateLimitResult =
  { allowed: true } | { allowed: false; retryAfterSeconds: number };

interface Window {
  count: number;
  start: number;
}

/** Above this many tracked clients, expired windows are dropped first. */
const MAX_TRACKED = 10_000;

export function createRateLimiter({
  limit,
  windowMs,
  now = Date.now,
}: {
  limit: number;
  windowMs: number;
  now?: () => number;
}) {
  const windows = new Map<string, Window>();

  function prune(at: number) {
    for (const [key, window] of windows) {
      if (at - window.start >= windowMs) windows.delete(key);
    }
  }

  return function check(key: string): RateLimitResult {
    const at = now();
    const window = windows.get(key);
    if (!window || at - window.start >= windowMs) {
      if (windows.size >= MAX_TRACKED) prune(at);
      windows.set(key, { count: 1, start: at });
      return { allowed: true };
    }
    if (window.count >= limit) {
      const retryAfterMs = windowMs - (at - window.start);
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)),
      };
    }
    window.count += 1;
    return { allowed: true };
  };
}

/** The client's IP: the first x-forwarded-for entry Vercel sets. */
export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip") || "unknown";
}
