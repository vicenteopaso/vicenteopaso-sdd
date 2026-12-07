"use client";

import type { Locale } from "@opaso/i18n";
import { readAppliedContrast } from "@opaso/preferences";
import type { MouseEvent, ReactNode } from "react";

import {
  bookingHref,
  type BookingPage,
  calLink,
  openCalPopup,
  popupConfig,
} from "@/lib/cal";

interface BookingLinkProps {
  page: BookingPage;
  locale: Locale;
  className?: string;
  children: ReactNode;
}

/**
 * A booking button (BOOK-01 to BOOK-03, ADR-0009): a real link to the
 * Cal.com page that opens in a new tab without JavaScript, on a modified
 * click and in High Contrast mode. A plain click opens Cal.com's popup in
 * the site's theme instead, loading the embed on that first click.
 */
export function BookingLink({
  page,
  locale,
  className,
  children,
}: BookingLinkProps) {
  const href = bookingHref(page, locale);

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // Let the browser handle new-tab and new-window clicks.
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    // Reach the document through the element, not the window/document
    // globals (docs/FORBIDDEN_PATTERNS.md).
    const doc = event.currentTarget.ownerDocument;
    const view = doc.defaultView;
    const root = doc.documentElement;
    // High Contrast keeps the plain link: Cal.com's popup has its own colours.
    if (!view || readAppliedContrast(root) === "more") return;

    event.preventDefault();
    openCalPopup(view, {
      calLink: calLink(page, locale),
      config: popupConfig(
        page,
        locale,
        root.classList.contains("dark") ? "dark" : "light",
      ),
      // The popup could not load: open the booking page itself.
      onFail: () => view.location.assign(href),
    });
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      data-booking={page}
      onClick={onClick}
    >
      {children}
    </a>
  );
}
