import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getErrorMessage, logError, logWarning } from "../../lib/error-logging";
import { markSentryReady, type SentryModule } from "../../lib/sentry-lazy";

describe("error-logging", () => {
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;
  let consoleWarnSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    consoleWarnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    consoleWarnSpy.mockRestore();
  });

  describe("logError", () => {
    it("logs Error instances with stack trace", () => {
      const error = new Error("Test error message");
      logError(error);

      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Application Error:",
        expect.stringContaining("Test error message"),
      );

      const logCall = consoleErrorSpy.mock.calls[0][1] as string;
      const logEntry = JSON.parse(logCall);

      expect(logEntry).toMatchObject({
        level: "error",
        message: "Test error message",
      });
      expect(logEntry.stack).toBeDefined();
      expect(logEntry.timestamp).toBeDefined();
    });

    it("logs non-Error values as strings", () => {
      logError("Simple string error");

      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
      const logCall = consoleErrorSpy.mock.calls[0][1] as string;
      const logEntry = JSON.parse(logCall);

      expect(logEntry).toMatchObject({
        level: "error",
        message: "Simple string error",
      });
      expect(logEntry.stack).toBeUndefined();
    });

    it("includes context information in log entry", () => {
      const error = new Error("Context test");
      const context = {
        component: "TestComponent",
        action: "testAction",
        userId: "user123",
        metadata: { key: "value" },
      };

      logError(error, context);

      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
      const logCall = consoleErrorSpy.mock.calls[0][1] as string;
      const logEntry = JSON.parse(logCall);

      expect(logEntry).toMatchObject({
        level: "error",
        message: "Context test",
        component: "TestComponent",
        action: "testAction",
        userId: "user123",
        metadata: { key: "value" },
      });
    });

    it("handles null/undefined errors gracefully", () => {
      logError(null);

      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
      const logCall = consoleErrorSpy.mock.calls[0][1] as string;
      const logEntry = JSON.parse(logCall);

      expect(logEntry.message).toBe("Unknown error");
    });

    it("suppresses console error output in browser test environments", () => {
      Object.defineProperty(window.navigator, "webdriver", {
        value: true,
        configurable: true,
      });

      logError(new Error("Playwright browser error"));

      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });
  });

  describe("logWarning", () => {
    it("logs warning messages with context", () => {
      const context = {
        component: "WarningComponent",
        action: "warningAction",
      };

      logWarning("Test warning message", context);

      expect(consoleWarnSpy).toHaveBeenCalledTimes(1);
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        "Application Warning:",
        expect.stringContaining("Test warning message"),
      );

      const logCall = consoleWarnSpy.mock.calls[0][1] as string;
      const logEntry = JSON.parse(logCall);

      expect(logEntry).toMatchObject({
        level: "warning",
        message: "Test warning message",
        component: "WarningComponent",
        action: "warningAction",
      });
      expect(logEntry.timestamp).toBeDefined();
    });

    it("logs warnings without context", () => {
      logWarning("Simple warning");

      expect(consoleWarnSpy).toHaveBeenCalledTimes(1);
      const logCall = consoleWarnSpy.mock.calls[0][1] as string;
      const logEntry = JSON.parse(logCall);

      expect(logEntry).toMatchObject({
        level: "warning",
        message: "Simple warning",
      });
    });
  });

  describe("getErrorMessage", () => {
    it("extracts message from Error instances", () => {
      const error = new Error("Error message");
      expect(getErrorMessage(error)).toBe("Error message");
    });

    it("returns string errors as-is", () => {
      expect(getErrorMessage("String error")).toBe("String error");
    });

    it("returns default message for unknown error types", () => {
      expect(getErrorMessage(null)).toBe("An unexpected error occurred");
      expect(getErrorMessage(undefined)).toBe("An unexpected error occurred");
      expect(getErrorMessage(123)).toBe("An unexpected error occurred");
      expect(getErrorMessage({})).toBe("An unexpected error occurred");
    });
  });

  describe("Sentry forwarding", () => {
    it("queues reports until the deferred SDK is ready, then sends them with context", async () => {
      const scope = {
        setTag: vi.fn(),
        setUser: vi.fn(),
        setContext: vi.fn(),
        setExtra: vi.fn(),
      };
      const sentry = {
        withScope: vi.fn((callback: (s: typeof scope) => void) =>
          callback(scope),
        ),
        captureException: vi.fn(),
      };

      const error = new Error("Before Sentry loaded");
      logError(error, {
        component: "Queued",
        action: "load",
        userId: "u1",
        metadata: { a: 1 },
      });
      await Promise.resolve();
      expect(sentry.captureException).not.toHaveBeenCalled();

      markSentryReady(sentry as unknown as SentryModule);
      await vi.waitFor(() => {
        expect(sentry.captureException).toHaveBeenCalledWith(error);
      });
      expect(scope.setTag).toHaveBeenCalledWith("component", "Queued");
      expect(scope.setTag).toHaveBeenCalledWith("action", "load");
      expect(scope.setUser).toHaveBeenCalledWith({ id: "u1" });
      expect(scope.setContext).toHaveBeenCalledWith("metadata", { a: 1 });

      logError("after ready");
      await vi.waitFor(() => {
        expect(sentry.captureException).toHaveBeenCalledWith(
          new Error("after ready"),
        );
      });
    });
  });
});
