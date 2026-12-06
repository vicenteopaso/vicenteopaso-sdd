/** Section marker: §NN ── LABEL ──────── (STYLE-01). */
export function SecHead({ n, label }: { n: string; label: string }) {
  return (
    <div className="v3-sec-head">
      <span className="v3-sec-head-num">§{n}</span>
      <span className="v3-sec-head-label">{label}</span>
      <span className="v3-sec-head-rule" />
    </div>
  );
}
