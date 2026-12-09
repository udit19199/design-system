import type { CSSProperties } from "react";

export default function ConcreteType({ variant = 1 }: { variant?: number }) {
  return (
    <div className={`stage s19 v${variant}`}>
      <div className="poem">
        <p className="l1">paper speaks.</p>
        <p className="l2">ink answers.</p>
        <p className="l3">the grid listens.</p>
        <p className="l4">accent insists.</p>
        <span className="poem-note">Four lines / one color</span>
      </div>
    </div>
  );
}
