"use client";

import type { SectionLink } from "./SectionIndex";
import { SectionBar, SectionRail } from "./StickyContents";
import { useElementPassed } from "./useScroll";

interface PageContentsProps {
  sections: readonly SectionLink[];
  /** The id of the element after which the index shows, e.g. the hero or an inline contents list. */
  after: string;
  /** The nav's name and the rail's title; defaults to the locale's "CONTENTS". */
  label?: string;
}

/**
 * The sticky index for a page with sections but no sidebar column: a rail from
 * lg up and a bottom bar below it, shown once the element with id `after` has
 * scrolled away. `ContentsIndex` uses it for its own list; a page with a
 * hand-built list or no list renders it directly.
 */
export function PageContents({ sections, after, label }: PageContentsProps) {
  const show = useElementPassed(after);
  return (
    <>
      <SectionRail sections={sections} label={label} show={show} />
      <SectionBar sections={sections} label={label} show={show} />
    </>
  );
}
