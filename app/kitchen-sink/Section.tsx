import type { ReactNode } from "react";

export default function Section({ n, title, note, children }: { n: string; title: string; note: string; children: ReactNode }) {
  return (
    <section className="sink-section">
      <header className="sink-section-head">
        <span className="sink-section-n">{n}</span>
        <h2 className="sink-section-title">{title}</h2>
        <p className="sink-section-note">{note}</p>
      </header>
      {children}
    </section>
  );
}
