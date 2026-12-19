"use client";

import { useLongPage, useScrollProgress } from "./useScroll";

/**
 * A 3px bar along the top edge that fills as the page is read, on every page
 * two screens tall or more (the site header renders it). Decorative: the
 * section index already tells assistive technology where the reader is.
 */
export function ReadingProgress() {
  const progress = useScrollProgress();
  const long = useLongPage(2);
  if (!long) return null;
  return (
    <div className="v3-progress" aria-hidden="true">
      <i style={{ transform: `scaleX(${progress / 100})` }} />
    </div>
  );
}
