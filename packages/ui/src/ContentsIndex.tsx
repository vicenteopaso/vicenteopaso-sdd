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
}

/** In-page contents list linking to numbered sections (STYLE-01). */
export function ContentsIndex({
  title,
  entries,
  strongSubtitles = false,
}: ContentsIndexProps) {
  const subClassName = strongSubtitles
    ? "v3-cv-toc-sub v3-toc-sub-strong"
    : "v3-cv-toc-sub";
  return (
    <>
      <div className="v3-toc-title">{title}</div>
      <div className="v3-toc">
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
    </>
  );
}
