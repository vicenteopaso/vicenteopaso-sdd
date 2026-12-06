import type { Route } from "next";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";

export interface FooterLink {
  label: string;
  href: string;
}

interface SiteFooterProps {
  /** Copyright lines, left. */
  copyright: ReactNode;
  links: readonly FooterLink[];
}

/** The footer every app renders (STYLE-01). Content comes from the app. */
export function SiteFooter({ copyright, links }: SiteFooterProps) {
  return (
    <footer className="v3-footer">
      <div className="v3-footer-inner">
        <div className="v3-footer-copyright">{copyright}</div>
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
