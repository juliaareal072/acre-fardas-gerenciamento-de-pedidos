import type { ReactNode } from "react";

export function Stat({ label, value, note, accent = false }: { label: string; value: ReactNode; note?: string; accent?: boolean }) {
  return (
    <article className={`stat-card ${accent ? "accent" : ""}`}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {note && <div className="stat-foot">{note}</div>}
    </article>
  );
}
