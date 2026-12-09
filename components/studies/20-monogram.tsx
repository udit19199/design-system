import type { CSSProperties } from "react";

export default function Monogram({ variant = 1 }: { variant?: number }) {
  return (
    <div className={`stage s20 v${variant}`}>
      <div className="mark-frame">
        <div className="mark-top">
          <span>UD-01</span>
          <span>Personal mark</span>
        </div>
        <div className="mark-glyph">
          U<span className="mark-sq"></span>
        </div>
        <div className="mark-bottom">
          <span>Udit Agarwal</span>
          <span>Vol. 01 / 2026</span>
        </div>
      </div>
    </div>
  );
}
