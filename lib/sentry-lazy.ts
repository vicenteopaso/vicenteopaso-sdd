/**
 * Deferred access to the Sentry SDK.
 *
 * In the browser the SDK (~170 KB of JS) is not part of the startup bundle:
 * instrumentation-client.ts imports and initializes it at background
 * priority once the page has loaded, then calls markSentryReady(). Code that
 * reports to Sentry calls whenSentryReady() instead of importing
 * @sentry/nextjs, so reports made before then queue and are sent once the
 * SDK is up. If the client never initializes Sentry (no DSN, tests), the
 * promise never resolves and reports are dropped, as Sentry would drop them.
 *
 * On the server the SDK is already loaded by instrumentation.ts, so the
 * dynamic import resolves from the module cache.
 */
import type * as SentryNamespace from "@sentry/nextjs";

export type SentryModule = typeof SentryNamespace;

// Assigned synchronously by the Promise executor below.
let resolveClientReady!: (sentry: SentryModule) => void;
const clientReady = new Promise<SentryModule>((resolve) => {
  resolveClientReady = resolve;
});

export function whenSentryReady(): Promise<SentryModule> {
  const { window: browserWindow } = globalThis as { window?: unknown };
  if (browserWindow === undefined) return import("@sentry/nextjs");
  return clientReady;
}

/** Called by instrumentation-client.ts after Sentry.init(). */
export function markSentryReady(sentry: SentryModule): void {
  resolveClientReady(sentry);
}
