// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

const sentryServerMock = vi.hoisted(() => ({
  withScope: vi.fn((callback: (scope: unknown) => void) =>
    callback({ setTag: vi.fn(), setExtra: vi.fn() }),
  ),
  captureException: vi.fn(),
}));

vi.mock("@sentry/nextjs", () => sentryServerMock);

describe("Sentry access on the server", () => {
  afterEach(() => {
    vi.resetModules();
    vi.restoreAllMocks();
  });

  it("resolves the SDK directly, without waiting for client init", async () => {
    const { whenSentryReady } = await import("../../lib/sentry-lazy");
    const sentry = await whenSentryReady();
    expect(sentry.captureException).toBe(sentryServerMock.captureException);
  });

  it("logError reports server errors to Sentry and logs them", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { logError } = await import("../../lib/error-logging");

    const error = new Error("route failed");
    logError(error, { component: "Route" });

    await vi.waitFor(() => {
      expect(sentryServerMock.captureException).toHaveBeenCalledWith(error);
    });
    expect(console.error).toHaveBeenCalledWith(
      "Application Error:",
      expect.stringContaining("route failed"),
    );
  });

  it("warns instead of throwing when the SDK cannot be loaded", async () => {
    vi.resetModules();
    const failure = new Error("module missing");
    vi.doMock("@sentry/nextjs", () => {
      throw failure;
    });
    vi.spyOn(console, "error").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { logError } = await import("../../lib/error-logging");

    logError(new Error("unreported"));

    await vi.waitFor(() => {
      expect(warn).toHaveBeenCalledWith(
        "[Sentry] Could not report error.",
        expect.anything(),
      );
    });
  });
});
