"use client";

import { type ReactNode, useEffect } from "react";

import { whenSentryReady } from "@/lib/sentry-lazy";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Global error boundary for the App Router.
 *
 * This component is used by Next.js to handle uncaught errors in the root
 * layout or template. It is also instrumented with Sentry so that React
 * render errors are reported.
 *
 * Note: global-error must define its own <html> and <body> tags since it
 * replaces the root layout when active.
 */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    // Report the error to Sentry once its deferred SDK is ready
    // (lib/sentry-lazy.ts). The same error instance may be reused, but this
    // hook will only run when Next.js renders the global error boundary.
    void whenSentryReady().then((Sentry) => Sentry.captureException(error));
  }, [error]);

  const title: ReactNode = "Something went wrong";
  const message: ReactNode =
    "An unexpected error occurred while rendering this page. Please try again.";

  return (
    <html lang="en">
      <body className="min-h-screen antialiased bg-[color:var(--bg-app)] text-[color:var(--text-primary)]">
        <div className="flex min-h-screen items-center justify-center p-6">
          <div className="section-card max-w-lg space-y-4 text-center">
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="text-sm text-[color:var(--text-muted)]">{message}</p>
            <div className="mt-4 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => reset()}
                className="btn-primary px-4 py-1.5 text-sm"
              >
                Try again
              </button>
              <button
                type="button"
                onClick={() => {
                  // As a fallback, allow users to fully reload the app.
                  if (typeof window !== "undefined") {
                    window.location.reload();
                  }
                }}
                className="btn-outline px-4 py-1.5 text-sm font-medium"
              >
                Reload
              </button>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
