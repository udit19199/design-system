const blocks = [
  { ln: "01", kind: "heading", depth: "0", text: "# field notes" },
  { ln: "02", kind: "list", depth: "1", text: "- paper is warm" },
  { ln: "03", kind: "list", depth: "1", text: "- ink is soft" },
  { ln: "04", kind: "list", depth: "1", text: "- grid is quiet" },
  { ln: "05", kind: "code", depth: "2", text: "accent: signal-01" },
  { ln: "06", kind: "quote", depth: "2", text: "> one accent, used well.", acc: true },
  { ln: "07", kind: "break", depth: "0", text: "## end / 07" },
];

const nodes = [
  { x: 24, y: 88, label: "# field notes", root: true },
  { x: 120, y: 42, label: "- paper is warm" },
  { x: 120, y: 88, label: "- ink is soft" },
  { x: 120, y: 134, label: "- grid is quiet" },
  { x: 216, y: 42, label: "``` accent" },
  { x: 216, y: 88, label: "> one accent", acc: true },
  { x: 216, y: 134, label: "## end / 07", dim: true },
];

const edge = (
  from: { x: number; y: number; label: string },
  to: { x: number; y: number },
) => {
  const start = from.x + from.label.length * 3.7 + 5;
  const end = to.x - 10;
  const mid = start + (end - start) / 2;
  return `M${start} ${from.y} H${mid} V${to.y} H${end}`;
};

export default function DocGraph({ variant = 1 }: { variant?: number }) {
  if (variant === 1) {
    return (
      <div className={`stage s07 v${variant}`}>
        <svg className="dgraph" viewBox="0 0 320 180" aria-label="Document as a node graph">
          {nodes.slice(1).map((node, i) => {
            const parent = nodes[i < 3 ? 0 : i - 2];
            return <path key={i} className={`edge${node.acc ? " edge-acc" : ""}`} d={edge(parent, node)} />;
          })}
          {nodes.map((node, i) => (
            <g key={i}>
              <rect
                x={node.x - 10}
                y={node.y - 2.5}
                width="4"
                height="4"
                className={node.acc ? "gdot gdot-acc" : node.root ? "gdot gdot-root" : "gdot"}
              />
              <text
                x={node.x}
                y={node.y}
                className={`gnode${node.root ? " gnode-root" : ""}${node.acc ? " gnode-acc" : ""}${node.dim ? " gnode-dim" : ""}`}
              >
                {node.label}
              </text>
            </g>
          ))}
          <text x="16" y="172" className="gnode gnode-dim">7 BLOCKS / 1 ACCENT</text>
          <text x="304" y="172" textAnchor="end" className="gnode gnode-dim">DEPTH 2</text>
        </svg>
      </div>
    );
  }

  if (variant === 2) {
    return (
      <div className={`stage s07 v${variant}`}>
        <div className="inspector">
          <div className="ins-head">
            <span>Ln</span>
            <span>Kind</span>
            <span>D</span>
            <span>Text</span>
          </div>
          {blocks.map((block) => (
            <div className={`ins-row${block.acc ? " is-acc" : ""}`} key={block.ln}>
              <span>{block.ln}</span>
              <span>{block.kind}</span>
              <span>{block.depth}</span>
              <span>{block.text}</span>
            </div>
          ))}
          <div className="ins-foot">
            <span>7 blocks</span>
            <span>1 accent</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`stage s07 v${variant}`}>
      <div className="doc">
        {blocks.map((block) => (
          <div className={`doc-row${block.acc ? " accent-row" : ""}`} key={block.ln}>
            <span className="rail">
              <i className={`node${block.acc ? " acc" : block.ln === "01" ? " filled" : ""}`}></i>
            </span>
            <span>
              <span className="hash">{block.text.split(" ")[0]}</span> {block.text.split(" ").slice(1).join(" ")}
            </span>
            <span className="ln">{block.ln}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
