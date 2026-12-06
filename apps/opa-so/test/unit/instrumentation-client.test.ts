import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sentryClientMock = vi.hoisted(() => ({
  init: vi.fn(),
  captureException: vi.fn(),
  addIntegration: vi.fn(),
  lazyLoadIntegration: vi.fn(),
  captureRouterTransitionStart: vi.fn(() => ({ type: "router-transition" })),
}));

vi.mock("@sentry/nextjs", () => sentryClientMock);

type SentryClientMock = typeof sentryClientMock;
interface InitOptions {
  dsn: string;
  environment: string;
  tracesSampleRate: number;
  replaysSessionSampleRate: number;
  replaysOnErrorSampleRate: number;
  integrations?: unknown;
}

const VALID_DSN =
  "https://1234567890abcdef1234567890abcdef@o123456.ingest.sentry.io/9999999";

// Helper to import the client instrumentation fresh per test with new env.
async function importClientInstrumentation() {
  vi.resetModules();
  return import("../../instrumentation-client");
}

// The SDK is imported and initialized after load, at background priority, so
// tests with a valid DSN wait for init before asserting.
async function importAndAwaitInit() {
  const mod = await importClientInstrumentation();
  await vi.waitFor(() => {
    expect(sentryClientMock.init).toHaveBeenCalled();
  });
  return mod;
}

describe("instrumentation-client Sentry init", () => {
  let warnSpy: ReturnType<typeof vi.spyOn>;
  let debugSpy: ReturnType<typeof vi.spyOn>;
  // Each fresh import adds window listeners; track them so one test's
  // listeners can't fire during the next.
  const windowListeners: [string, EventListenerOrEventListenerObject][] = [];
  const realAddEventListener = window.addEventListener.bind(window);

  beforeEach(() => {
    vi.spyOn(window, "addEventListener").mockImplementation(
      (type, listener, options) => {
        windowListeners.push([type, listener]);
        realAddEventListener(type, listener, options);
      },
    );
    warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    debugSpy = vi.spyOn(console, "debug").mockImplementation(() => {});
    sentryClientMock.init.mockReset();
    sentryClientMock.captureException.mockClear();
    sentryClientMock.addIntegration.mockClear();
    sentryClientMock.lazyLoadIntegration.mockReset();
    sentryClientMock.captureRouterTransitionStart.mockClear();
    delete process.env.VITEST;
    delete process.env.NEXT_PUBLIC_SENTRY_DSN;
    delete process.env.SENTRY_ENVIRONMENT;
    delete process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT;
  });

  afterEach(() => {
    for (const [type, listener] of windowListeners.splice(0)) {
      window.removeEventListener(type, listener);
    }
    vi.mocked(window.addEventListener).mockRestore();
    vi.restoreAllMocks();
    delete (globalThis as { scheduler?: unknown }).scheduler;
    warnSpy.mockRestore();
    debugSpy.mockRestore();
    delete process.env.NEXT_PUBLIC_SENTRY_DSN;
    delete process.env.VITEST;
    delete process.env.SENTRY_ENVIRONMENT;
    delete process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT;
  });

  it("exports onRouterTransitionStart hook, a no-op until Sentry loads", async () => {
    process.env = { ...process.env, NODE_ENV: "development" };
    const mod = await importClientInstrumentation();
    expect(mod.onRouterTransitionStart).toBeDefined();
    mod.onRouterTransitionStart("/from", "push");
    expect(
      sentryClientMock.captureRouterTransitionStart,
    ).not.toHaveBeenCalled();
  });

  it("forwards router transitions to Sentry once it is initialized", async () => {
    process.env = { ...process.env, NODE_ENV: "production" };
    process.env.NEXT_PUBLIC_SENTRY_DSN = VALID_DSN;
    const mod = await importAndAwaitInit();
    mod.onRouterTransitionStart("/to", "push");
    expect(sentryClientMock.captureRouterTransitionStart).toHaveBeenCalledWith(
      "/to",
      "push",
    );
  });

  it("skips init and warns when NEXT_PUBLIC_SENTRY_DSN is missing (dev)", async () => {
    process.env = { ...process.env, NODE_ENV: "development" };
    delete process.env.NEXT_PUBLIC_SENTRY_DSN;

    await importClientInstrumentation();
    const sentry =
      (await import("@sentry/nextjs")) as unknown as SentryClientMock;
    expect(sentry.init).not.toHaveBeenCalled();
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining("No NEXT_PUBLIC_SENTRY_DSN provided"),
    );
  });

  it("skips init and warns when DSN looks invalid", async () => {
    process.env = { ...process.env, NODE_ENV: "development" };
    process.env.NEXT_PUBLIC_SENTRY_DSN = "https://INVALID_DSN_NOT_PUBLIC";

    await importClientInstrumentation();
    const sentry =
      (await import("@sentry/nextjs")) as unknown as SentryClientMock;
    expect(sentry.init).not.toHaveBeenCalled();
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining("does not look like a public client key"),
    );
  });

  it("skips init silently in production when DSN missing (no leak)", async () => {
    process.env = { ...process.env, NODE_ENV: "production" };
    delete process.env.NEXT_PUBLIC_SENTRY_DSN;
    await importClientInstrumentation();
    const sentry =
      (await import("@sentry/nextjs")) as unknown as SentryClientMock;
    expect(sentry.init).not.toHaveBeenCalled();
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it("initializes Sentry with valid public DSN, without bundling Replay", async () => {
    process.env = { ...process.env, NODE_ENV: "production" };
    process.env.NEXT_PUBLIC_SENTRY_DSN =
      "https://1234567890abcdef1234567890abcdef@o123456.ingest.sentry.io/9999999";
    process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT = "prod-env";

    await importAndAwaitInit();
    const sentry =
      (await import("@sentry/nextjs")) as unknown as SentryClientMock;
    expect(sentry.init).toHaveBeenCalledTimes(1);
    const initArg = sentry.init.mock.calls[0][0] as InitOptions;
    expect(initArg.dsn).toBe(process.env.NEXT_PUBLIC_SENTRY_DSN);
    expect(initArg.environment).toBe("prod-env");
    expect(initArg.tracesSampleRate).toBe(0.1);
    expect(initArg.replaysSessionSampleRate).toBe(0.1);
    expect(initArg.replaysOnErrorSampleRate).toBe(1.0);
    expect(initArg.integrations).toBeUndefined();
    expect(sentry.lazyLoadIntegration).not.toHaveBeenCalled();
  });

  it("tags events with the inlined public environment, not SENTRY_ENVIRONMENT", async () => {
    // Regression: the client read SENTRY_ENVIRONMENT, which Next.js never
    // exposes to the browser, so preview deployments reported "production".
    process.env = { ...process.env, NODE_ENV: "production" };
    process.env.NEXT_PUBLIC_SENTRY_DSN =
      "https://1234567890abcdef1234567890abcdef@o123456.ingest.sentry.io/9999999";
    process.env.SENTRY_ENVIRONMENT = "server-only-value";

    await importAndAwaitInit();
    const initArg = sentryClientMock.init.mock.calls[0][0] as InitOptions;
    expect(initArg.environment).toBe("production");

    process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT = "preview";
    sentryClientMock.init.mockClear();
    await importAndAwaitInit();
    const previewArg = sentryClientMock.init.mock.calls[0][0] as InitOptions;
    expect(previewArg.environment).toBe("preview");
  });

  it("lazy-loads Session Replay once, on the first interaction", async () => {
    process.env = { ...process.env, NODE_ENV: "production" };
    process.env.NEXT_PUBLIC_SENTRY_DSN =
      "https://1234567890abcdef1234567890abcdef@o123456.ingest.sentry.io/9999999";
    const replay = { name: "Replay" };
    const replayIntegration = vi.fn(() => replay);
    sentryClientMock.lazyLoadIntegration.mockResolvedValue(replayIntegration);

    await importAndAwaitInit();
    const sentry =
      (await import("@sentry/nextjs")) as unknown as SentryClientMock;

    window.dispatchEvent(new Event("pointerdown"));
    window.dispatchEvent(new Event("keydown"));
    await vi.waitFor(() => {
      expect(sentry.addIntegration).toHaveBeenCalledWith(replay);
    });
    expect(sentry.lazyLoadIntegration).toHaveBeenCalledTimes(1);
    expect(sentry.lazyLoadIntegration).toHaveBeenCalledWith(
      "replayIntegration",
    );
  });

  it("warns instead of throwing when Session Replay fails to load", async () => {
    process.env = { ...process.env, NODE_ENV: "production" };
    process.env.NEXT_PUBLIC_SENTRY_DSN =
      "https://1234567890abcdef1234567890abcdef@o123456.ingest.sentry.io/9999999";
    const failure = new Error("blocked");
    sentryClientMock.lazyLoadIntegration.mockRejectedValue(failure);

    await importAndAwaitInit();
    window.dispatchEvent(new Event("scroll"));

    await vi.waitFor(() => {
      expect(warnSpy).toHaveBeenCalledWith(
        "[Sentry] Session Replay failed to load.",
        failure,
      );
    });
    expect(sentryClientMock.addIntegration).not.toHaveBeenCalled();
  });

  it("initializes Sentry with a region-scoped DSN (e.g. EU/DE data residency)", async () => {
    process.env = { ...process.env, NODE_ENV: "production" };
    process.env.NEXT_PUBLIC_SENTRY_DSN =
      "https://1234567890abcdef1234567890abcdef@o123456.ingest.de.sentry.io/9999999";

    await importAndAwaitInit();
    const sentry =
      (await import("@sentry/nextjs")) as unknown as SentryClientMock;
    expect(sentry.init).toHaveBeenCalledTimes(1);
    const initArg = sentry.init.mock.calls[0][0] as InitOptions;
    expect(initArg.dsn).toBe(process.env.NEXT_PUBLIC_SENTRY_DSN);
  });

  it("prints debug message when VITEST flag is set and actually skips Sentry.init", async () => {
    process.env = { ...process.env, NODE_ENV: "test" };
    process.env.VITEST = "true";
    process.env.NEXT_PUBLIC_SENTRY_DSN =
      "https://1234567890abcdef1234567890abcdef@o123456.ingest.sentry.io/9999999";

    await importClientInstrumentation();
    expect(debugSpy).toHaveBeenCalledWith(
      expect.stringContaining("Skipping client init in tests"),
    );
    // Regression: the "skip in tests" branch used to be a no-op that only
    // logged, then fell through and still validated/initialized Sentry.
    const sentry =
      (await import("@sentry/nextjs")) as unknown as SentryClientMock;
    expect(sentry.init).not.toHaveBeenCalled();
  });

  describe("deferred loading", () => {
    beforeEach(() => {
      process.env = { ...process.env, NODE_ENV: "production" };
      process.env.NEXT_PUBLIC_SENTRY_DSN = VALID_DSN;
    });

    it("waits for the load event before importing and initializing", async () => {
      vi.spyOn(document, "readyState", "get").mockReturnValue("loading");

      await importClientInstrumentation();
      await new Promise((resolve) => setTimeout(resolve, 20));
      expect(sentryClientMock.init).not.toHaveBeenCalled();

      window.dispatchEvent(new Event("load"));
      await vi.waitFor(() => {
        expect(sentryClientMock.init).toHaveBeenCalledTimes(1);
      });
    });

    it("runs at background priority when the Scheduler API exists", async () => {
      const postTask = vi.fn((callback: () => void) => {
        callback();
        return Promise.resolve();
      });
      (globalThis as { scheduler?: unknown }).scheduler = { postTask };

      await importAndAwaitInit();
      expect(postTask).toHaveBeenCalledWith(expect.any(Function), {
        priority: "background",
      });
    });

    it("reports errors thrown before init once Sentry is up", async () => {
      vi.spyOn(document, "readyState", "get").mockReturnValue("loading");
      await importClientInstrumentation();

      const thrown = new Error("early failure");
      window.dispatchEvent(
        new ErrorEvent("error", { error: thrown, message: thrown.message }),
      );
      const rejection = Object.assign(new Event("unhandledrejection"), {
        reason: "early rejection",
      });
      window.dispatchEvent(rejection);
      expect(sentryClientMock.captureException).not.toHaveBeenCalled();

      window.dispatchEvent(new Event("load"));
      await vi.waitFor(() => {
        expect(sentryClientMock.captureException).toHaveBeenCalledWith(thrown);
      });
      expect(sentryClientMock.captureException).toHaveBeenCalledWith(
        "early rejection",
      );

      // Sentry's own handlers take over after init: no more buffering.
      sentryClientMock.captureException.mockClear();
      // Mark the synthetic error handled so jsdom doesn't report it.
      const markHandled = (event: Event) => event.preventDefault();
      window.addEventListener("error", markHandled);
      window.dispatchEvent(
        new ErrorEvent("error", {
          error: new Error("late"),
          message: "late",
          cancelable: true,
        }),
      );
      expect(sentryClientMock.captureException).not.toHaveBeenCalled();
    });

    it("releases reports queued through lib/sentry-lazy after init", async () => {
      await importAndAwaitInit();
      const { whenSentryReady } = await import("../../lib/sentry-lazy");
      const sentry = await whenSentryReady();
      expect(sentry.init).toBe(sentryClientMock.init);
    });

    it("warns instead of throwing when the SDK fails to initialize", async () => {
      const failure = new Error("init failed");
      sentryClientMock.init.mockImplementation(() => {
        throw failure;
      });

      await importClientInstrumentation();
      await vi.waitFor(() => {
        expect(warnSpy).toHaveBeenCalledWith(
          "[Sentry] Client SDK failed to load.",
          failure,
        );
      });
    });
  });
});
