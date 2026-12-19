"use client";

import { SectionBar, SectionRail } from "./StickyContents";
import { useElementPassed } from "./useScroll";

export interface ContentsEntry {
  /** Section number, shown as §NN. */
  n: string;
  /** Target element id. */
  id: string;
  /** Title. */
  t: string;
  /** Subtitle. */
  s: string;
}

interface ContentsIndexProps {
  title: string;
  entries: readonly ContentsEntry[];
  /** Full-strength subtitles (the home hero) instead of muted ones. */
  strongSubtitles?: boolean;
  /** The id of the list, which the sticky index watches to know when to show. */
  id?: string;
}

/**
 * In-page contents list linking to numbered sections (STYLE-01). Once it has
 * scrolled out of view, a sticky index with the same sections takes over: a
 * rail from lg up, a bottom bar below it. Never both at once.
 */
export function ContentsIndex({
  title,
  entries,
  strongSubtitles = false,
  id = "contents",
}: ContentsIndexProps) {
  const passed = useElementPassed(id);
  const sections = entries.map((entry) => ({ id: entry.id, title: entry.t }));
  const subClassName = strongSubtitles
    ? "v3-cv-toc-sub v3-toc-sub-strong"
    : "v3-cv-toc-sub";
  return (
    <>
      <div className="v3-toc-title">{title}</div>
      <div className="v3-toc" id={id}>
        {entries.map((entry) => (
          <a key={entry.n} href={`#${entry.id}`} className="v3-cv-toc-row">
            <span className="v3-toc-num">§{entry.n}</span>
            <span>
              <span className="v3-cv-toc-label">{entry.t}</span>
              <span className={subClassName}>— {entry.s}</span>
            </span>
            <span className="v3-toc-arrow">↓</span>
          </a>
        ))}
      </div>
      <SectionRail sections={sections} label={title} show={passed} />
      <SectionBar sections={sections} label={title} show={passed} />
    </>
  );
}
