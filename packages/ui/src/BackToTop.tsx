"use client";

import { useLocale } from "./LocaleProvider";
import { scrollToTop } from "./scrollToTop";
import { useScrolledPast } from "./useScroll";

export const backToTopLabels = {
  en: "Back to top",
  es: "Volver arriba",
} as const;

/**
 * A square button, bottom right, that returns to the top of a long page once
 * it has been scrolled well past the first screens. Pages with the mobile
 * section bar hide it below lg: the bar carries its own.
 */
export function BackToTop() {
  const { locale } = useLocale();
  const visible = useScrolledPast(1.5);
  if (!visible) return null;
  return (
    <button
      type="button"
      className="v3-top"
      aria-label={backToTopLabels[locale]}
      onClick={scrollToTop}
    >
      <span aria-hidden="true">↑</span>
    </button>
  );
}
