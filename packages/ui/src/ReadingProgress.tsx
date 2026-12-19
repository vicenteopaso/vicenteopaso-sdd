"use client";

import { useScrollProgress } from "./useScroll";

/**
 * A 3px bar along the top edge that fills as the page is read. Decorative:
 * the section index already tells assistive technology where the reader is.
 */
export function ReadingProgress() {
  const progress = useScrollProgress();
  return (
    <div className="v3-progress" aria-hidden="true">
      <i style={{ transform: `scaleX(${progress / 100})` }} />
    </div>
  );
}
