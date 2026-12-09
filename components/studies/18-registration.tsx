import type { CSSProperties } from "react";

export default function Registration({ variant = 1 }: { variant?: number }) {
  return (
    <div className={`stage s18 v${variant}`}>
      <span className="crop tl"></span>
      <span className="crop tr"></span>
      <span className="crop bl"></span>
      <span className="crop br"></span>
      <span className="trim"></span>
      <span className="cross">
        <i></i>
      </span>
      <span className="meta left">
        Trim 148 × 210 mm
        <br />
        Reg / A
      </span>
      <span className="meta right">
        Style Lab 01
        <br />
        09.12.2026
      </span>
      <span className="colorbar">
        <i></i>
        <i></i>
        <i></i>
        <i></i>
      </span>
    </div>
  );
}
