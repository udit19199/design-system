const files = [
  { name: "type.md", size: "2.1K" },
  { name: "color.md", size: "1.4K" },
  { name: "grid.md", size: "0.9K" },
  { name: "voice.md", size: "1.8K", acc: true },
  { name: "accent.css", size: "0.3K", deep: true },
];

export default function NodeMap({ variant = 1 }: { variant?: number }) {
  if (variant === 2) {
    return (
      <div className={`stage s01 v${variant}`}>
        <div className="outline">
          <div className="out-row is-root">
            <span className="out-guide">/</span>
            <span className="out-name">index.md</span>
            <span className="out-dots" />
            <span className="out-size">2.4K</span>
          </div>
          {files.map((file, i) => (
            <div className={`out-row${file.acc ? " is-acc" : ""}${file.deep ? " is-deep" : ""}`} key={file.name}>
              <span className="out-guide">{file.deep ? "└─" : "├─"}</span>
              <span className="out-name">{file.name}</span>
              <span className="out-dots" />
              <span className="out-size">{file.size}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 3) {
    return (
      <div className={`stage s01 v${variant}`}>
        <div className="nest">
          <div className="nest-head">
            <span>index.md</span>
            <span>Root / 04</span>
          </div>
          {files.slice(0, 3).map((file) => (
            <div className="nest-row" key={file.name}>
              <span>{file.name}</span>
              <span>{file.size}</span>
            </div>
          ))}
          <div className="nest-box">
            <div className="nest-head is-acc">
              <span>voice.md</span>
              <span>1.8K</span>
            </div>
            <div className="nest-row">
              <span>accent.css</span>
              <span>0.3K</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
