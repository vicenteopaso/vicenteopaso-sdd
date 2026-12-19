import type { Route } from "next";
import Link from "next/link";
import { Fragment } from "react";

import { BackToTop } from "./BackToTop";

export interface FooterLink {
  label: string;
  href: string;
}

interface SiteFooterProps {
  /** Whose site it is, e.g. identity.name. */
  owner: string;
  /** Where they are, e.g. identity.location. */
  location: string;
  /** The tagline before the heart, in the page's locale. */
  tagline: string;
  /** The heart's accessible name, in the page's locale. */
  heartLabel: string;
  links: readonly FooterLink[];
}

/**
 * The footer every app renders (STYLE-01). The copyright is the same on every
 * site, set in capitals like the rest of the footer; only the links differ.
 */
export function SiteFooter({
  owner,
  location,
  tagline,
  heartLabel,
  links,
}: SiteFooterProps) {
  const year = new Date().getFullYear();
  return (
    <footer className="v3-footer">
      <BackToTop />
      <div className="v3-footer-inner">
        <div className="v3-footer-copyright">
          <span>
            © {year} {owner.toLocaleUpperCase()} ·{" "}
            {location.toLocaleUpperCase()}
          </span>
          <span>
            {/* Non-breaking space keeps the heart on the same line as the
                last word when the tagline wraps on mobile. */}
            {tagline}
            {" "}
            {/* U+FE0E forces the text glyph, so the theme red applies instead
                of the platform's fixed-colour emoji. */}
            <span
              className="v3-footer-heart"
              role="img"
              aria-label={heartLabel}
            >
              {"❤︎"}
            </span>
          </span>
        </div>
        <div className="v3-footer-links">
          {links.map((l, i) => (
            <Fragment key={l.href}>
              <Link href={l.href as Route} className="v3-footer-link">
                {l.label}
              </Link>
              {i < links.length - 1 && <span className="v3-footer-sep">|</span>}
            </Fragment>
          ))}
        </div>
      </div>
    </footer>
  );
}
