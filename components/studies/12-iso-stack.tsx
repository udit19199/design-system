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
];

export default function IsoStack({ variant = 1 }: { variant?: number }) {
  if (variant === 3) {
    return (
      <div className={`stage s12 v${variant}`}>
        <svg viewBox="0 0 320 180" aria-label="Plan view of a plate">
          <rect className="plan-plate" x="70" y="38" width="180" height="104" rx="3" />
          <circle className="plan-hole" cx="160" cy="90" r="30" />
          <circle className="plan-core" cx="160" cy="90" r="7" />
          <line className="plan-center" x1="160" y1="24" x2="160" y2="156" />
          <line className="plan-center" x1="56" y1="90" x2="264" y2="90" />
          <circle className="plan-bolt" cx="96" cy="62" r="2.4" />
          <circle className="plan-bolt" cx="224" cy="62" r="2.4" />
          <circle className="plan-bolt" cx="96" cy="118" r="2.4" />
          <circle className="plan-bolt" cx="224" cy="118" r="2.4" />
          <line className="lead" x1="70" y1="28" x2="250" y2="28" />
          <line className="lead" x1="70" y1="24" x2="70" y2="32" />
          <line className="lead" x1="250" y1="24" x2="250" y2="32" />
          <text x="160" y="26" textAnchor="middle" className="t-dim">180</text>
          <line className="lead" x1="262" y1="38" x2="262" y2="142" />
          <line className="lead" x1="258" y1="38" x2="266" y2="38" />
          <line className="lead" x1="258" y1="142" x2="266" y2="142" />
          <text x="266" y="90" textAnchor="middle" className="t-dim" transform="rotate(90 266 90)">104</text>
          <line className="lead" x1="190" y1="90" x2="236" y2="58" />
          <text x="240" y="58" className="t-acc">Ø 60</text>
          <text x="16" y="172" className="t-dim">PLAN VIEW / PLATE 04</text>
          <text x="304" y="172" textAnchor="end" className="t-dim">T 6 / 6061</text>
        </svg>
      </div>
    );
  }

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
      </svg>
    </div>
  );
}
