import type { Locale } from "@opaso/i18n";

import type { bookingPage } from "@/content";
import { bookingUrl } from "@/content";

/**
 * Cal.com booking as a click-loaded popup (BOOK-02 to BOOK-05, ADR-0009).
 *
 * Every booking button is a real link to the Cal.com page. On the first
 * plain click the embed script is added to the page and the booking page
 * opens in Cal.com's popup; until then nothing is loaded from Cal.com.
 */

/** Cal.com's embed script. Its origin is the only script-src it needs. */
export const CAL_EMBED_SCRIPT = "https://app.cal.com/embed/embed.js";

/** Where the popup's iframe loads the booking page from (Cal("init")). */
export const CAL_ORIGIN = "https://cal.com";

/** Tags every booking with where it came from (BOOK-04). */
const SOURCE = "consulting.opa.so";

export type BookingPage = keyof typeof bookingPage;

/**
 * The button's href: the Cal.com page with UTM parameters, which Cal.com
 * stores on the booking (visible to the host only).
 */
export function bookingHref(page: BookingPage, locale: Locale): string {
  const url = new URL(bookingUrl(page, locale));
  url.searchParams.set("utm_source", SOURCE);
  url.searchParams.set("utm_medium", page);
  url.searchParams.set("utm_content", locale);
  return url.toString();
}

/** "vicenteopaso/15min": the form Cal("modal") takes. */
export function calLink(page: BookingPage, locale: Locale): string {
  return new URL(bookingUrl(page, locale)).pathname.replace(/^\//, "");
}

/**
 * The popup's config: the site's theme, the same UTM parameters as the
 * link, and booking metadata (stored on the booking and sent in webhooks).
 */
export function popupConfig(
  page: BookingPage,
  locale: Locale,
  theme: "light" | "dark",
): Record<string, string> {
  return {
    theme,
    utm_source: SOURCE,
    utm_medium: page,
    utm_content: locale,
    "metadata[source]": SOURCE,
    "metadata[page]": page,
    "metadata[locale]": locale,
  };
}

/** The global the embed script reads its queued instructions from. */
type CalQueue = ((...instruction: unknown[]) => void) & {
  q: unknown[][];
  ns: Record<string, unknown>;
  loaded?: boolean;
};

type CalWindow = Window & { Cal?: CalQueue };

interface OpenPopupOptions {
  calLink: string;
  config: Record<string, string>;
  /** Runs when the script or the booking page fails to load. */
  onFail: () => void;
}

/** The latest click's fallback, per window: one popup is open at a time. */
const fallbacks = new WeakMap<Window, () => void>();

/**
 * Open a booking page in Cal.com's popup, adding the embed script the first
 * time. Instructions are queued on `window.Cal` until the script runs, the
 * way Cal.com's own snippet does it.
 */
export function openCalPopup(view: Window, options: OpenPopupOptions): void {
  const win = view as CalWindow;
  fallbacks.set(view, options.onFail);
  let cal = win.Cal;

  if (!cal) {
    const queue: CalQueue = Object.assign(
      (...instruction: unknown[]) => {
        queue.q.push(instruction);
      },
      { q: [] as unknown[][], ns: {} },
    );
    win.Cal = cal = queue;

    const doc = view.document;
    const script = doc.createElement("script");
    script.src = CAL_EMBED_SCRIPT;
    script.async = true;
    script.addEventListener("error", () => {
      // The next click tries again rather than queueing into a dead stub.
      script.remove();
      delete win.Cal;
      fallbacks.get(view)?.();
    });
    doc.head.appendChild(script);

    cal("init", { origin: CAL_ORIGIN });
    cal("on", {
      action: "linkFailed",
      callback: () => {
        win.Cal?.("closeModal");
        fallbacks.get(view)?.();
      },
    });
  }

  cal("modal", { calLink: options.calLink, config: options.config });
}
