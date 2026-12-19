/* eslint-disable no-restricted-globals -- Scrolling the window and moving
   focus are page-level effects of a click; no component owns them. */

/**
 * Takes the reader back to the top: smoothly, unless they asked for less
 * motion (WCAG 2.3.3). Focus moves to the page heading too, so keyboard and
 * screen-reader users do not stay stranded at the bottom of the page.
 */
export function scrollToTop() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  const heading = document.querySelector<HTMLElement>("h1");
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}
