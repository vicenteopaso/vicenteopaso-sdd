import type { ReactNode } from "react";

import { site } from "@/content/site";

/**
 * Pieces the landing and due diligence pages share, so both read as one
 * site (DD-02).
 */

/** §NN and the section's <h2>, which names the section. */
export function SectionHeading({
  id,
  number,
  children,
  inverse = false,
}: {
  id: string;
  number: string;
  children: ReactNode;
  inverse?: boolean;
}) {
  return (
    <>
      <p
        className={`c-sec-num ${inverse ? "c-accent-inverse" : "v3-accent-text"}`}
      >
        {number}
      </p>
      <h2 id={`${id}-heading`} className="c-h2">
        {children}
      </h2>
    </>
  );
}

/** The site's email beside a booking button (BOOK-06). */
export function FallbackEmail() {
  return (
    <a href={site.mailto} className="c-fallback-email v3-hover-link">
      → {site.email}
    </a>
  );
}
