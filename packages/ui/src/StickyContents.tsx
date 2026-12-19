"use client";

import { type KeyboardEvent, useId, useState } from "react";

import { backToTopLabels } from "./BackToTop";
import { useLocale } from "./LocaleProvider";
import { scrollToTop } from "./scrollToTop";
import { contentsLabels, type SectionLink } from "./SectionIndex";
import { useActiveSection } from "./useActiveSection";

interface StickyContentsProps {
  sections: readonly SectionLink[];
  /** The nav's name; defaults to the locale's "CONTENTS". */
  label?: string;
  /** Whether to show. Defaults to once the first section is being read. */
  show?: boolean;
}

function number(index: number) {
  return `§${String(index + 1).padStart(2, "0")}`;
}

/**
 * Below lg: a bar fixed to the bottom edge that names the section being read
 * and opens the full list upward. It carries the way back to the top, so the
 * page needs no second floating control. From lg up, the sidebar or rail
 * takes over and this is not displayed.
 */
export function SectionBar({ sections, label, show }: StickyContentsProps) {
  const { locale } = useLocale();
  const active = useActiveSection(sections.map((section) => section.id));
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const closeOnEscape = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") setOpen(false);
  };
  if (!(show ?? active !== null)) return null;
  const name = label ?? contentsLabels[locale];
  const index = sections.findIndex((section) => section.id === active);
  const current = sections[index];
  return (
    <nav aria-label={name} className="v3-sec-bar">
      {open && (
        <ol id={panelId} className="v3-sec-bar-panel v3-list-reset">
          {sections.map((section, i) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="v3-sec-index-link"
                aria-current={active === section.id ? "location" : undefined}
                onClick={() => setOpen(false)}
                onKeyDown={closeOnEscape}
              >
                <span className="v3-toc-num">{number(i)}</span>
                <span>{section.title}</span>
              </a>
            </li>
          ))}
        </ol>
      )}
      <div className="v3-sec-bar-row">
        <button
          type="button"
          className="v3-sec-bar-toggle"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          onClick={() => setOpen((value) => !value)}
          onKeyDown={closeOnEscape}
        >
          <span className="v3-toc-num">{current ? number(index) : "§--"}</span>
          <span>{current ? current.title : name}</span>
          <span aria-hidden="true">{open ? "▴" : "▾"}</span>
        </button>
        <button
          type="button"
          className="v3-sec-bar-top"
          aria-label={backToTopLabels[locale]}
          onClick={() => {
            setOpen(false);
            scrollToTop();
          }}
        >
          <span aria-hidden="true">↑</span>
        </button>
      </div>
    </nav>
  );
}

/**
 * From lg up, on pages whose contents list sits in the text: a rail of ticks
 * at the right edge that appears once that list has scrolled away. The tick of
 * the section being read is longer; hovering or focusing the rail unfolds the
 * titles. The same "§NN" numbering as the sidebar and the lists.
 */
export function SectionRail({
  sections,
  label,
  show = true,
}: StickyContentsProps) {
  const { locale } = useLocale();
  const active = useActiveSection(sections.map((section) => section.id));
  if (!show) return null;
  const name = label ?? contentsLabels[locale];
  return (
    <nav aria-label={name} className="v3-rail">
      <ol className="v3-list-reset">
        {sections.map((section, i) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              className="v3-rail-link"
              aria-current={active === section.id ? "location" : undefined}
            >
              <span className="v3-rail-text">
                <span className="v3-toc-num">{number(i)}</span>
                <span>{section.title}</span>
              </span>
              <span className="v3-rail-tick" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
