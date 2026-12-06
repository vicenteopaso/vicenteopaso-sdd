export interface Stat {
  /** The figure, e.g. "20+". */
  k: string;
  /** Its caption. */
  v: string;
}

/** A row of headline figures with captions (STYLE-01). */
export function StatStrip({
  items,
  className,
}: {
  items: readonly Stat[];
  /** Extra classes on the section, e.g. "v3-container". */
  className?: string;
}) {
  return (
    <section className={className ? `v3-impact ${className}` : "v3-impact"}>
      <div className="v3-impact-grid">
        {items.map((x, i) => (
          <div key={i} className="v3-impact-cell">
            <div className="v3-impact-stat">{x.k}</div>
            <div className="v3-impact-caption">{x.v}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
