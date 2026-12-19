import type { Route } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { ReadingProgress } from "./ReadingProgress";

export interface HeaderLink {
  label: string;
  href: string;
  /**
   * `true` for the page being shown (`aria-current="page"`); `"location"`
   * for the section of the page being read, e.g. from a scroll spy.
   */
  current?: boolean | "location";
  /** Extra class, e.g. `v3-nav-link--wide` for a link only wide screens show. */
  className?: string;
}

interface SiteHeaderProps {
  /** Logo and meta, left. */
  brand: ReactNode;
  /** Accessible name of the primary navigation. */
  navLabel: string;
  links: readonly HeaderLink[];
  /** Language switch, theme and contrast toggles and any extra links, right. */
  controls: ReactNode;
}

/**
 * The sticky header every app renders (STYLE-01). Content comes from the app.
 * It also carries the reading-progress bar for long pages.
 */
export function SiteHeader({
  brand,
  navLabel,
  links,
  controls,
}: SiteHeaderProps) {
  return (
    <header className="v3-nav">
      <ReadingProgress />
      <div className="v3-nav-inner">
        <div className="v3-nav-brand">{brand}</div>
        <nav aria-label={navLabel} className="v3-nav-links">
          {links.map((l) => (
            <Link
              key={l.label}
              href={l.href as Route}
              className={
                l.className ? `v3-nav-link ${l.className}` : "v3-nav-link"
              }
              aria-current={
                l.current === "location"
                  ? "location"
                  : l.current
                    ? "page"
                    : undefined
              }
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="v3-nav-controls">{controls}</div>
      </div>
    </header>
  );
}
