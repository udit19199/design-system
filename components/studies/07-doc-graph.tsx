import type { CSSProperties } from "react";

export default function DocGraph({ variant = 1 }: { variant?: number }) {
  return (
    <div className={`stage s07 v${variant}`}>
      <div className="doc">
        <div className="doc-row">
          <span className="rail">
            <i className="node filled"></i>
          </span>
          <span className="md-b">
            <span className="hash">#</span> field notes
          </span>
          <span className="ln">01</span>
        </div>
        <div className="doc-row">
          <span className="rail">
            <i className="node"></i>
          </span>
          <span>
            <span className="hash">-</span> paper is warm
          </span>
          <span className="ln">02</span>
        </div>
        <div className="doc-row">
          <span className="rail">
            <i className="node"></i>
          </span>
          <span>
            <span className="hash">-</span> ink is soft
          </span>
          <span className="ln">03</span>
        </div>
        <div className="doc-row">
          <span className="rail">
            <i className="node"></i>
          </span>
          <span>
            <span className="hash">-</span> grid is quiet
          </span>
          <span className="ln">04</span>
        </div>
        <div className="doc-row">
          <span className="rail">
            <i className="node"></i>
          </span>
          <span>
            <span className="hash">```</span>
            <span className="blank"> accent: signal-01</span>
          </span>
          <span className="ln">05</span>
        </div>
        <div className="doc-row accent-row">
          <span className="rail">
            <i className="node acc"></i>
          </span>
          <span className="md-quote">{">"} one accent, used well.</span>
          <span className="ln">06</span>
        </div>
        <div className="doc-row">
          <span className="rail">
            <i className="node"></i>
          </span>
          <span className="blank">## end / 07</span>
          <span className="ln">07</span>
        </div>
      </div>
    </div>
  );
}
