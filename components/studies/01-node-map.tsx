import type { CSSProperties } from "react";

export default function NodeMap({ variant = 1 }: { variant?: number }) {
  return (
    <div className={`stage s01 v${variant}`}>
      <div className="tree">
        <div className="tree-root">
          <span className="file main">index.md</span>
          <span className="file-meta">ROOT / 04</span>
        </div>
        <div className="tree-rows">
          <div className="tree-row">
            <span className="file">type.md</span>
            <span className="file-meta">2.1K</span>
          </div>
          <div className="tree-row">
            <span className="file">color.md</span>
            <span className="file-meta">1.4K</span>
          </div>
          <div className="tree-row">
            <span className="file">grid.md</span>
            <span className="file-meta">0.9K</span>
          </div>
          <div className="tree-row branch">
            <span className="file acc">voice.md</span>
            <span className="file-meta">1.8K</span>
            <div className="sub-row">
              <span className="file">accent.css</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
