"use client";

/* eslint-disable no-restricted-globals -- A scroll spy reads where the page's
   sections sit and listens to the window's scroll: page layout outside any
   component's tree, which a ref cannot reach. Nothing here writes the DOM. */

import { useSyncExternalStore } from "react";

/**
 * A section counts as being read once its top has scrolled up to here: just
 * under the sticky header.
 */
const READING_LINE = 96;

/**
 * The last of `ids` whose section has reached the reading line, or null
 * above the first. At the very bottom of the page the last section wins,
 * since a short final section may never reach the line.
 */
function activeSection(ids: readonly string[]): string | null {
  const root = document.documentElement;
  const atBottom = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
  let current: string | null = null;
  for (const id of ids) {
    const section = document.getElementById(id);
    if (
      section &&
      (atBottom || section.getBoundingClientRect().top <= READING_LINE)
    ) {
      current = id;
    }
  }
  return current;
}

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
}

/** The section being read, kept current as the page scrolls. Null on the server. */
export function useActiveSection(ids: readonly string[]): string | null {
  return useSyncExternalStore(
    subscribe,
    () => activeSection(ids),
    () => null,
  );
}
