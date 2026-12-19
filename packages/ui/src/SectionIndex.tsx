"use client";

import { useLocale } from "./LocaleProvider";
import { useActiveSection } from "./useActiveSection";

export interface SectionLink {
  id: string;
  title: string;
}

export const contentsLabels = { en: "CONTENTS", es: "CONTENIDO" } as const;

/**
 * The sections of a long page, as a sticky list beside it, with the one being
 * read marked. The same "§NN" numbering as the contents lists on the home page
 * and the CV. Its parent decides where it sits and when it shows.
 */
export function SectionIndex({
  sections,
}: {
  sections: readonly SectionLink[];
}) {
  const { locale } = useLocale();
  const active = useActiveSection(sections.map((section) => section.id));
  return (
    <nav aria-label={contentsLabels[locale]} className="v3-sec-index">
      <div className="v3-toc-title">{contentsLabels[locale]} ----</div>
      <ol className="v3-list-reset">
        {sections.map((section, index) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              className="v3-sec-index-link"
              aria-current={active === section.id ? "location" : undefined}
            >
              <span className="v3-toc-num">
                §{String(index + 1).padStart(2, "0")}
              </span>
              <span>{section.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
