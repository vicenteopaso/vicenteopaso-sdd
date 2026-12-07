import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BookingLink } from "@/app/components/BookingLink";
import { booking } from "@/content/site";
import {
  bookingHref,
  CAL_EMBED_SCRIPT,
  CAL_ORIGIN,
  calLink,
  openCalPopup,
  popupConfig,
} from "@/lib/cal";

type CalStub = ((...args: unknown[]) => void) & { q: unknown[][] };
const calGlobal = () => (window as Window & { Cal?: CalStub }).Cal;
const embedScripts = () =>
  document.head.querySelectorAll(`script[src="${CAL_EMBED_SCRIPT}"]`);

function reset() {
  delete (window as Window & { Cal?: CalStub }).Cal;
  embedScripts().forEach((script) => script.remove());
  document.documentElement.className = "";
  document.documentElement.removeAttribute("data-contrast");
}

beforeEach(reset);
afterEach(() => {
  reset();
  vi.restoreAllMocks();
});

describe("booking tags (BOOK-04)", () => {
  it("adds UTM parameters to the Cal.com link", () => {
    expect(bookingHref("home", "es")).toBe(
      `${booking.healthCheck.es}?utm_source=consulting.opa.so&utm_medium=home&utm_content=es`,
    );
    expect(bookingHref("rates", "en")).toBe(
      `${booking.discovery.en}?utm_source=consulting.opa.so&utm_medium=rates&utm_content=en`,
    );
  });

  it("gives the popup the Cal.com link without its origin", () => {
    expect(calLink("home", "en")).toBe("vicenteopaso/ai-eng-health-check-en");
    expect(calLink("rates", "es")).toBe("vicenteopaso/15min");
  });

  it("passes the theme, the UTM parameters and booking metadata", () => {
    expect(popupConfig("home", "es", "dark")).toEqual({
      theme: "dark",
      utm_source: "consulting.opa.so",
      utm_medium: "home",
      utm_content: "es",
      "metadata[source]": "consulting.opa.so",
      "metadata[page]": "home",
      "metadata[locale]": "es",
    });
  });
});

describe("openCalPopup", () => {
  const options = (onFail = vi.fn()) => ({
    calLink: "vicenteopaso/15min",
    config: { theme: "light" },
    onFail,
  });

  it("adds the embed script once and queues init, the failure listener and the popup", () => {
    openCalPopup(window, options());
    openCalPopup(window, options());

    expect(embedScripts()).toHaveLength(1);
    const queue = calGlobal()?.q ?? [];
    expect(queue.map(([action]) => action)).toEqual([
      "init",
      "on",
      "modal",
      "modal",
    ]);
    expect(queue[0]).toEqual(["init", { origin: CAL_ORIGIN }]);
    expect(queue[2]).toEqual([
      "modal",
      { calLink: "vicenteopaso/15min", config: { theme: "light" } },
    ]);
  });

  it("closes the popup and runs the latest fallback when the booking page fails", () => {
    const first = vi.fn();
    const latest = vi.fn();
    openCalPopup(window, options(first));
    openCalPopup(window, options(latest));

    const [, listener] = calGlobal()?.q[1] as [
      string,
      { action: string; callback: () => void },
    ];
    expect(listener.action).toBe("linkFailed");
    listener.callback();

    expect(calGlobal()?.q.at(-1)).toEqual(["closeModal"]);
    expect(first).not.toHaveBeenCalled();
    expect(latest).toHaveBeenCalledOnce();
  });

  it("falls back, and lets the next click retry, when the script fails to load", () => {
    const onFail = vi.fn();
    openCalPopup(window, options(onFail));
    embedScripts()[0].dispatchEvent(new Event("error"));

    expect(onFail).toHaveBeenCalledOnce();
    expect(calGlobal()).toBeUndefined();
    expect(embedScripts()).toHaveLength(0);
  });

  it("runs no fallback on linkFailed once the stub is gone", () => {
    openCalPopup(window, options());
    const [, listener] = calGlobal()?.q[1] as [
      string,
      { callback: () => void },
    ];
    reset();
    expect(() => listener.callback()).not.toThrow();
  });
});

describe("BookingLink (BOOK-02, BOOK-03)", () => {
  const renderLink = () =>
    render(
      <BookingLink page="home" locale="en" className="btn">
        Book
      </BookingLink>,
    );

  it("is a real new-tab link to the tagged Cal.com page", () => {
    renderLink();
    const link = screen.getByRole("link", { name: "Book" });
    expect(link).toHaveAttribute("href", bookingHref("home", "en"));
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveAttribute("data-booking", "home");
    expect(link).toHaveClass("btn");
  });

  it("opens the popup in the dark theme on a plain click", () => {
    document.documentElement.classList.add("dark");
    renderLink();
    const allowed = fireEvent.click(screen.getByRole("link", { name: "Book" }));

    expect(allowed).toBe(false);
    expect(calGlobal()?.q.at(-1)).toEqual([
      "modal",
      {
        calLink: "vicenteopaso/ai-eng-health-check-en",
        config: popupConfig("home", "en", "dark"),
      },
    ]);
  });

  it("uses the light theme otherwise", () => {
    renderLink();
    fireEvent.click(screen.getByRole("link", { name: "Book" }));
    expect(calGlobal()?.q.at(-1)).toEqual([
      "modal",
      {
        calLink: "vicenteopaso/ai-eng-health-check-en",
        config: popupConfig("home", "en", "light"),
      },
    ]);
  });

  it("opens the booking page itself when the popup fails", () => {
    const assign = vi.fn();
    vi.spyOn(window, "location", "get").mockReturnValue({
      ...window.location,
      assign,
    });
    renderLink();
    fireEvent.click(screen.getByRole("link", { name: "Book" }));
    embedScripts()[0].dispatchEvent(new Event("error"));
    expect(assign).toHaveBeenCalledWith(bookingHref("home", "en"));
  });

  it.each([
    ["a middle click", { button: 1 }],
    ["a Cmd-click", { metaKey: true }],
    ["a Ctrl-click", { ctrlKey: true }],
    ["a Shift-click", { shiftKey: true }],
    ["an Alt-click", { altKey: true }],
  ])("leaves %s to the browser", (_, init) => {
    renderLink();
    const allowed = fireEvent.click(
      screen.getByRole("link", { name: "Book" }),
      init,
    );
    expect(allowed).toBe(true);
    expect(calGlobal()).toBeUndefined();
  });

  it("stays a plain link in High Contrast mode", () => {
    document.documentElement.setAttribute("data-contrast", "more");
    renderLink();
    const allowed = fireEvent.click(screen.getByRole("link", { name: "Book" }));
    expect(allowed).toBe(true);
    expect(calGlobal()).toBeUndefined();
  });
});
