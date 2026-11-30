import { markSentryReady, type SentryModule } from "./lib/sentry-lazy";

/**
 * Client-side Sentry initialization.
 *
 * This file is automatically loaded by Next.js instrumentation for client-side
 * error tracking and performance monitoring.
 *
 * The SDK is not imported statically: it was ~170 KB of the JS every page
 * parsed and ran before hydration, the biggest single block of main-thread
 * work on mobile. It is imported and initialized at background priority once
 * the page has loaded. Errors thrown before then are buffered and reported
 * after init, and lib/sentry-lazy.ts queues logError() reports likewise.
 */

let sentry: SentryModule | undefined;

// Hook to capture router transitions for client-side navigation performance
// monitoring. Transitions before the SDK has loaded are not traced.
export function onRouterTransitionStart(href: string, navigationType: string) {
  sentry?.captureRouterTransitionStart(href, navigationType);
}

// Basic check: Sentry public DSNs look like 'https://<publicKey>@o<orgId>.ingest[.<region>].sentry.io/<projectId>'
// Secret auth tokens are much longer and do not belong in the client bundle.
function isLikelyPublicDSN(dsn: string | undefined): boolean {
  if (!dsn) return false;
  // Public DSNs have a key of 32 hex chars, no colons, and an '@' before the host.
  // The ingest host may include a region segment (us/us2/eu/de) for data-residency
  // projects, e.g. https://1234567890abcdef1234567890abcdef@o123456.ingest.de.sentry.io/1234567
  // Matched case-insensitively since the hex key's casing isn't guaranteed.
  const publicDsnPattern =
    /^https:\/\/[0-9a-f]{32}@o\d+\.ingest\.(?:us2\.|us\.|eu\.|de\.)?sentry\.io\/\d+$/i;
  return publicDsnPattern.test(dsn);
}

const isTestEnv =
  process.env.NODE_ENV === "test" || Boolean(process.env.VITEST);

if (isTestEnv) {
  // Actually skip Sentry initialization during unit tests to avoid
  // unnecessary client hooks, rather than just logging that we would.
  if (process.env.VITEST) {
    // eslint-disable-next-line no-console
    console.debug("[Sentry] Skipping client init in tests.");
  }
} else {
  // Ensure the DSN is a public client key, not a secret auth token.
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

  if (!dsn) {
    // No DSN provided; skip Sentry init.
    if (process.env.NODE_ENV !== "production") {
      // Only warn in non-prod to avoid leaking info in prod.
      // eslint-disable-next-line no-console
      console.warn(
        "[Sentry] No NEXT_PUBLIC_SENTRY_DSN provided; client-side error tracking is disabled.",
      );
    }
  } else if (!isLikelyPublicDSN(dsn)) {
    // DSN does not look like a public client key; warn and skip Sentry init.
    // eslint-disable-next-line no-console
    console.warn(
      "[Sentry] The DSN provided in NEXT_PUBLIC_SENTRY_DSN does not look like a public client key. " +
        "Do not expose secret auth tokens in the client bundle. Sentry client initialization skipped.",
    );
  } else {
    const flushEarlyErrors = bufferEarlyErrors();
    void loadSentryInBackground(dsn, flushEarlyErrors);
  }
}

/**
 * Imports and initializes the SDK after the page has loaded, at background
 * priority. Module evaluation and init() each cost a long task on a
 * mid-range phone, so each runs in its own background task.
 */
async function loadSentryInBackground(
  dsn: string,
  flushEarlyErrors: (Sentry: SentryModule) => void,
) {
  try {
    await pageLoaded();
    await backgroundTask();
    const Sentry = await import("@sentry/nextjs");
    await backgroundTask();
    Sentry.init({
      dsn,
      // Inlined from SENTRY_ENVIRONMENT by next.config.mjs; the unprefixed
      // var is not available in the browser bundle.
      environment:
        process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT || process.env.NODE_ENV,
      // Adjust these sample rates based on your traffic and quota.
      tracesSampleRate: 0.1,
      replaysSessionSampleRate: 0.1,
      replaysOnErrorSampleRate: 1.0,
    });
    sentry = Sentry;
    flushEarlyErrors(Sentry);
    markSentryReady(Sentry);
    deferReplayUntilInteraction(Sentry);
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.warn("[Sentry] Client SDK failed to load.", error);
  }
}

function pageLoaded(): Promise<void> {
  const { document } = globalThis as { document?: Document };
  if (!document || document.readyState === "complete") {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    globalThis.addEventListener("load", () => resolve(), { once: true });
  });
}

/**
 * Resolves in a new task at background priority (scheduler.postTask), so
 * the work after it never competes with rendering or input. Browsers
 * without the Scheduler API (Safari) fall back to a macrotask; no
 * cross-task priority ordering is needed here.
 */
function backgroundTask(): Promise<void> {
  const { scheduler } = globalThis as {
    scheduler?: {
      postTask?: (
        callback: () => void,
        options: { priority: "background" },
      ) => Promise<void>;
    };
  };
  if (typeof scheduler?.postTask === "function") {
    return scheduler.postTask(() => {}, { priority: "background" });
  }
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/**
 * Sentry's own global handlers only exist after init, so uncaught errors and
 * rejections are collected until then. Returns the function that reports
 * them and stops collecting.
 */
function bufferEarlyErrors(): (Sentry: SentryModule) => void {
  const scope = globalThis;
  if (typeof scope.addEventListener !== "function") return () => {};

  const early: unknown[] = [];
  const onError = (event: ErrorEvent) => {
    early.push(event.error ?? new Error(event.message));
  };
  const onRejection = (event: PromiseRejectionEvent) => {
    early.push(event.reason);
  };
  scope.addEventListener("error", onError);
  scope.addEventListener("unhandledrejection", onRejection);

  return (Sentry) => {
    scope.removeEventListener("error", onError);
    scope.removeEventListener("unhandledrejection", onRejection);
    for (const error of early.splice(0)) Sentry.captureException(error);
  };
}

/**
 * Session Replay (rrweb) is the bulk of the Sentry client bundle. Bundling it
 * cost ~120 KB of mostly-unused JS and main-thread time on every page load,
 * so it is pulled from Sentry's CDN on the visitor's first interaction
 * instead. Visits with no interaction have nothing worth replaying.
 */
function deferReplayUntilInteraction(Sentry: SentryModule) {
  const scope = globalThis;
  if (typeof scope.addEventListener !== "function") return;

  const events = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
  const load = () => {
    for (const type of events) scope.removeEventListener(type, load);
    Sentry.lazyLoadIntegration("replayIntegration")
      .then((replayIntegration) => Sentry.addIntegration(replayIntegration()))
      .catch((error: unknown) => {
        // eslint-disable-next-line no-console
        console.warn("[Sentry] Session Replay failed to load.", error);
      });
  };
  for (const type of events) {
    scope.addEventListener(type, load, { once: true, passive: true });
  }
}
