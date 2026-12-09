import type { CSSProperties } from "react";

export default function Datasheet({ variant = 1 }: { variant?: number }) {
  return (
    <div className={`stage s02 v${variant}`}>
      <div className="spec">
        <div className="spec-title">
          <span>Style / Datasheet</span>
          <span>Rev. 01</span>
        </div>
        <div className="spec-row head">
          <span>Parameter</span>
          <span>Nominal</span>
          <span>Tol</span>
          <span>Unit</span>
        </div>
        <div className="spec-row">
          <span>surface</span>
          <span>#191918</span>
          <span>±0</span>
          <span>hex</span>
        </div>
        <div className="spec-row">
          <span>content</span>
          <span>#F4F3F1</span>
          <span>±0</span>
          <span>hex</span>
        </div>
        <div className="spec-row">
          <span>line</span>
          <span>#363531</span>
          <span>±0</span>
          <span>hex</span>
        </div>
        <div className="spec-row is-accent">
          <span>accent</span>
          <span>SIGNAL-01</span>
          <span>±0</span>
          <span>oklch</span>
        </div>
        <div className="spec-row">
          <span>type</span>
          <span>MONO / 10</span>
          <span>±0</span>
          <span>px</span>
        </div>
        <div className="spec-row">
          <span>grid</span>
          <span>22</span>
          <span>±0</span>
          <span>px</span>
        </div>
        <div className="spec-row">
          <span>radius</span>
          <span>2</span>
          <span>±0</span>
          <span>px</span>
        </div>
        <div className="spec-row">
          <span>weight</span>
          <span>500</span>
          <span>±25</span>
          <span>—</span>
        </div>
        <div className="spec-row">
          <span>tracking</span>
          <span>-0.01</span>
          <span>±0</span>
          <span>em</span>
        </div>
        <div className="spec-note">
          <span>All values nominal at 20°C</span>
          <span>Sheet 1 / 1</span>
        </div>
      </div>
    </div>
  );
}
