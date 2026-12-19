"use client";

/* eslint-disable no-restricted-globals -- These hooks read how far the page
   has scrolled and listen to the window's scroll: page geometry outside any
   component's tree, which a ref cannot reach. Nothing here writes the DOM. */

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
}

/** How far down the page is, as a whole percent. 0 on the server. */
export function useScrollProgress(): number {
  return useSyncExternalStore(
    subscribe,
    () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return 0;
      return Math.min(
        100,
        Math.max(0, Math.round((window.scrollY / max) * 100)),
      );
    },
    () => 0,
  );
}

/** Whether the page is at least `screens` windows tall. False on the server. */
export function useLongPage(screens: number): boolean {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.scrollHeight >= screens * window.innerHeight,
    () => false,
  );
}

/**
 * Whether the page is long (three screens or more) and has been scrolled past
 * `screens` screens. False on the server, and on short pages, where a way back
 * to the top would only be noise.
 */
export function useScrolledPast(screens: number): boolean {
  return useSyncExternalStore(
    subscribe,
    () =>
      document.documentElement.scrollHeight >= 3 * window.innerHeight &&
      window.scrollY > screens * window.innerHeight,
    () => false,
  );
}

/** Where the sticky header ends: an element above this line is out of sight. */
const HEADER_EDGE = 80;

/**
 * Whether the element with this id has scrolled up out of sight, under the
 * sticky header. False while it is on screen, below the viewport, missing,
 * or not laid out.
 */
export function useElementPassed(id: string): boolean {
  return useSyncExternalStore(
    subscribe,
    () => {
      const box = document.getElementById(id)?.getBoundingClientRect();
      // No height means no layout (not rendered), not "scrolled away".
      return box ? box.height > 0 && box.bottom < HEADER_EDGE : false;
    },
    () => false,
  );
}

/**
 * How many pixels of the page's footer are in view, from the bottom of the
 * viewport up. 0 while the footer is below the fold, missing, or not laid out.
 * Lets a floating control ride above the footer instead of covering it.
 */
export function useFooterOverlap(): number {
  return useSyncExternalStore(
    subscribe,
    () => {
      const box = document.querySelector("footer")?.getBoundingClientRect();
      if (!box || box.height === 0) return 0;
      return Math.max(0, Math.round(window.innerHeight - box.top));
    },
    () => 0,
  );
}
