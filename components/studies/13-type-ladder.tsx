import type { CSSProperties } from "react";

export default function TypeLadder({ variant = 1 }: { variant?: number }) {
  return (
    <div className={`stage s13 v${variant}`}>
      <div className="ladder">
        <div className="rung">
          <span className="rung-name">Display</span>
          <span
            className="rung-sample"
            style={{ fontSize: "12cqw" } as CSSProperties}
          >
            Aa
          </span>
          <span className="rung-val">64 / 60</span>
        </div>
        <div className="rung">
          <span className="rung-name">Title</span>
          <span
            className="rung-sample"
            style={{ fontSize: "8cqw" } as CSSProperties}
          >
            Aa
          </span>
          <span className="rung-val">40 / 44</span>
        </div>
        <div className="rung">
          <span className="rung-name">Heading</span>
          <span
            className="rung-sample"
            style={{ fontSize: "5.6cqw" } as CSSProperties}
          >
            Aa
          </span>
          <span className="rung-val">24 / 30</span>
        </div>
        <div className="rung is-accent">
          <span className="rung-name">Body</span>
          <span
            className="rung-sample"
            style={{ fontSize: "4cqw" } as CSSProperties}
          >
            Aa
          </span>
          <span className="rung-val">16 / 24</span>
        </div>
        <div className="rung">
          <span className="rung-name">Caption</span>
          <span
            className="rung-sample"
            style={{ fontSize: "3cqw" } as CSSProperties}
          >
            Aa
          </span>
          <span className="rung-val">11 / 16</span>
        </div>
        <div className="rung">
          <span className="rung-name">Label</span>
          <span
            className="rung-sample"
            style={{ fontSize: "2.2cqw" } as CSSProperties}
          >
            Aa
          </span>
          <span className="rung-val">08 / 12</span>
        </div>
      </div>
    </div>
  );
}
