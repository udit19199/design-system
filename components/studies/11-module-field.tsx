import type { CSSProperties } from "react";

export default function ModuleField({ variant = 1 }: { variant?: number }) {
  return (
    <div className={`stage s11 v${variant}`}>
      <div className="modgrid">
        <div className="cell" data-k="A1"></div>
        <div className="cell v-hatch" data-k="A2"></div>
        <div className="cell" data-k="A3"></div>
        <div className="cell v-dot" data-k="A4"></div>
        <div className="cell" data-k="A5"></div>
        <div className="cell v-ink" data-k="A6"></div>
        <div className="cell v-ink" data-k="B1"></div>
        <div className="cell" data-k="B2"></div>
        <div className="cell v-cross" data-k="B3"></div>
        <div className="cell" data-k="B4"></div>
        <div className="cell v-half" data-k="B5"></div>
        <div className="cell" data-k="B6"></div>
        <div className="cell" data-k="C1"></div>
        <div className="cell v-ring" data-k="C2"></div>
        <div className="cell" data-k="C3"></div>
        <div className="cell v-acc" data-k="C4"></div>
        <div className="cell" data-k="C5"></div>
        <div className="cell v-hatch" data-k="C6"></div>
        <div className="cell v-bar" data-k="D1"></div>
        <div className="cell" data-k="D2"></div>
        <div className="cell v-dot" data-k="D3"></div>
        <div className="cell" data-k="D4"></div>
        <div className="cell v-ink" data-k="D5"></div>
        <div className="cell" data-k="D6"></div>
      </div>
      <div className="modcap">
        <span>6 × 4 / unit 08</span>
        <span>Fill key: ink / hatch / accent</span>
      </div>
    </div>
  );
}
