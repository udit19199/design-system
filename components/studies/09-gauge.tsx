import type { CSSProperties } from "react";

export default function Gauge({ variant = 1 }: { variant?: number }) {
  return (
    <div className={`stage s09 v${variant}`}>
      <div className="gauge">
        <div className="gauge-clip">
          <div className="dial">
            <div className="ticks"></div>
            <div className="arc"></div>
            <div className="needle"></div>
          </div>
        </div>
        <div className="hub"></div>
        <div className="scale">
          <span className="n0">0</span>
          <span className="n25">25</span>
          <span className="n50">50</span>
          <span className="n75">75</span>
          <span className="n100">100</span>
        </div>
      </div>
      <div className="readout">
        <strong>68</strong>
        <span>OUTPUT / %</span>
      </div>
    </div>
  );
}
