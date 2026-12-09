type Plate = { cy: number; w: number; h: number; t: number; acc?: boolean };

const plate = (cx: number, cy: number, w: number, h: number, t: number) => ({
  top: `${cx},${cy - h} ${cx + w},${cy} ${cx},${cy + h} ${cx - w},${cy}`,
  left: `${cx - w},${cy} ${cx},${cy + h} ${cx},${cy + h + t} ${cx - w},${cy + t}`,
  right: `${cx + w},${cy} ${cx},${cy + h} ${cx},${cy + h + t} ${cx + w},${cy + t}`,
  holeY: cy,
});

const PlateShape = ({ cx, cy, w, h, t, acc }: Plate & { cx: number }) => {
  const p = plate(cx, cy, w, h, t);
  return (
    <g>
      <polygon className="plate plate-top" points={p.top} />
      <polygon className="plate plate-side" points={p.left} />
      <polygon className="plate plate-side" points={p.right} />
      <ellipse
        className={acc ? "hole hole-acc" : "hole"}
        cx={cx}
        cy={p.holeY}
        rx={(w * 0.112).toFixed(2)}
        ry={(h * 0.112).toFixed(2)}
      />
    </g>
  );
};

const stacks: Plate[][] = [
  [
    { cy: 132, w: 80, h: 40, t: 6 },
    { cy: 108, w: 80, h: 40, t: 6 },
    { cy: 84, w: 80, h: 40, t: 6 },
    { cy: 60, w: 80, h: 40, t: 6, acc: true },
  ],
  [
    { cy: 150, w: 64, h: 32, t: 4 },
    { cy: 132, w: 64, h: 32, t: 4 },
    { cy: 114, w: 64, h: 32, t: 4 },
    { cy: 96, w: 64, h: 32, t: 4, acc: true },
    { cy: 78, w: 64, h: 32, t: 4 },
    { cy: 60, w: 64, h: 32, t: 4 },
    { cy: 42, w: 64, h: 32, t: 4 },
    { cy: 24, w: 64, h: 32, t: 4 },
  ],
  [
    { cy: 90, w: 104, h: 52, t: 0 },
    { cy: 90, w: 78, h: 39, t: 0 },
    { cy: 90, w: 52, h: 26, t: 0 },
    { cy: 90, w: 26, h: 13, t: 0, acc: true },
  ],
];

export default function IsoStack({ variant = 1 }: { variant?: number }) {
  const plates = stacks[variant - 1] ?? stacks[0];
  const cx = 150;
  return (
    <div className={`stage s12 v${variant}`}>
      <svg viewBox="0 0 320 180" aria-label="Isometric stack of plates">
        <line className="iso-axis" x1={cx} y1="14" x2={cx} y2="172" />
        {plates.map((p, i) => (
          <PlateShape key={i} cx={cx} {...p} />
        ))}
        {variant === 1 && (
          <>
            <line className="lead" x1="232" y1="54" x2="248" y2="54" />
            <line className="lead" x1="232" y1="78" x2="248" y2="78" />
            <line className="lead" x1="232" y1="102" x2="248" y2="102" />
            <line className="lead" x1="232" y1="126" x2="248" y2="126" />
            <text x="252" y="56" className="t-acc">
              L3 / ACCENT
            </text>
            <text x="252" y="80">
              L2 / TYPE
            </text>
            <text x="252" y="104">
              L1 / GRID
            </text>
            <text x="252" y="128" className="t-dim">
              L0 / SURFACE
            </text>
            <text x="16" y="172" className="t-dim">
              PLATE / 04
            </text>
          </>
        )}
        {variant === 2 && (
          <>
            <text x="238" y="98" className="t-acc">
              L3 / ACCENT
            </text>
            <text x="238" y="112" className="t-dim">
              8 PLATES
            </text>
            <text x="16" y="172" className="t-dim">
              STACK / 08
            </text>
          </>
        )}
        {variant === 3 && (
          <>
            <line className="lead" x1="254" y1="90" x2="276" y2="90" />
            <line className="lead" x1="228" y1="129" x2="248" y2="148" />
            <line className="lead" x1="202" y1="116" x2="212" y2="152" />
            <line className="lead" x1="176" y1="103" x2="176" y2="152" />
            <text x="278" y="92" className="t-acc">
              CORE
            </text>
            <text x="250" y="152" className="t-dim">
              PLATE 03
            </text>
            <text x="212" y="158" className="t-dim">
              PLATE 02
            </text>
            <text x="160" y="164" className="t-dim">
              PLATE 01
            </text>
            <text x="16" y="26" className="t-dim">
              TOP VIEW / 4 RINGS
            </text>
          </>
        )}
      </svg>
    </div>
  );
}
