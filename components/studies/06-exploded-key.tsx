import type { CSSProperties } from "react";

export default function ExplodedKey({ variant = 1 }: { variant?: number }) {
  return (
    <div className={`stage s06 v${variant}`}>
      <div className="explode">
        <span className="axis"></span>
        <div className="dim">
          <span>4.0 MM</span>
        </div>
        <div className="layer cap"></div>
        <div className="layer dome"></div>
        <div className="layer base">
          <span className="pin p1"></span>
          <span className="pin p2"></span>
        </div>
        <span className="lbl l1">
          Cap <b>ABS</b>
        </span>
        <span className="lbl l2">
          Dome <b>Rubber</b>
        </span>
        <span className="lbl l3">
          Contact <b>Gold</b>
        </span>
      </div>
    </div>
  );
}
