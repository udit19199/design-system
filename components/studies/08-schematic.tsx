const square = (y: number, period: number) => {
  let d = `M16 ${y}`;
  let high = false;
  for (let x = 16; x < 304; x += period / 2) {
    d += ` H${Math.min(x + period / 2, 304)} V${high ? y : y - 20}`;
    high = !high;
  }
  return d;
};

export default function Schematic({ variant = 1 }: { variant?: number }) {
  return (
    <div className={`stage s08 v${variant}`}>
      <svg viewBox="0 0 320 180" aria-label="Circuit schematic">
        <defs>
          <pattern
            id={`s08grid-${variant}`}
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M10 0H0V10"
              fill="none"
              stroke="oklch(0.297 0.006 91.6)"
              strokeWidth=".5"
            />
          </pattern>
          <marker
            id={`s08arrow-${variant}`}
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L8 4 L0 8 z" fill="var(--ink)" />
          </marker>
          <marker
            id={`s08arrowAcc-${variant}`}
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L8 4 L0 8 z" fill="var(--accent)" />
          </marker>
        </defs>
        <rect width="320" height="180" fill={`url(#s08grid-${variant})`} />
        <rect x="10" y="10" width="300" height="150" className="frame" />

        {variant === 1 && (
          <>
            <path className="wire" d="M44 50 H100" />
            <path className="wire" d="M140 50 H180" />
            <path className="wire" d="M44 50 V86" />
            <path className="wire" d="M44 94 V130" />
            <path className="wire" d="M44 130 H110" />
            <path className="wire" d="M110 130 H180" />
            <path className="wire" d="M180 50 V86" />
            <path className="wire" d="M180 94 V130" />
            <path className="wire" d="M180 50 H240" />
            <path className="wire" d="M180 130 H240" />
            <path className="wire" d="M240 50 V78" />
            <path className="acc" d="M180 50 H240 V78" />
            <path
              className="comp"
              d="M100 50 l5 -7 l10 14 l10 -14 l10 14 l5 -7"
            />
            <path className="comp" d="M168 86 H192" />
            <path className="comp" d="M168 94 H192" />
            <path className="acc" d="M240 78 q12 6 0 12 q12 6 0 12" />
            <path className="acc" d="M240 102 V130 H180" />
            <path className="comp" d="M32 86 H56" />
            <path className="comp" d="M38 94 H50" />
            <path className="wire" d="M110 130 V146" />
            <path
              className="comp"
              d="M98 146 H122 M102 150 H118 M106 154 H114"
            />
            <circle className="dot" cx="180" cy="50" r="2" />
            <circle className="dot" cx="180" cy="130" r="2" />
            <circle className="dot-acc" cx="240" cy="50" r="2" />
            <circle className="dot-acc" cx="240" cy="130" r="2" />
            <text x="60" y="80">
              V1 / 9V
            </text>
            <text x="104" y="36">
              R1 10K
            </text>
            <text x="198" y="88">
              C1 4µ7
            </text>
            <text x="254" y="92" className="t-acc">
              L1 2mH
            </text>
            <text x="128" y="150" className="t-dim">
              GND
            </text>
            <text x="252" y="64" className="t-acc">
              PATH B
            </text>
            <text x="16" y="172" className="t-dim">
              FIG. 08 / SIGNAL PATH
            </text>
            <text x="304" y="172" textAnchor="end" className="t-dim">
              SCALE 1:1
            </text>
          </>
        )}

        {variant === 2 && (
          <>
            {[
              { x: 22, label: "INPUT", sub: "48 KHZ" },
              { x: 122, label: "PROCESS", sub: "DSP / 02" },
              { x: 222, label: "OUTPUT", sub: "24 BIT" },
            ].map((block) => (
              <g key={block.label}>
                <rect
                  x={block.x}
                  y="62"
                  width="76"
                  height="46"
                  fill="var(--paper-2)"
                  stroke="var(--ink)"
                />
                <text x={block.x + 8} y="82">
                  {block.label}
                </text>
                <text x={block.x + 8} y="96" className="t-dim">
                  {block.sub}
                </text>
              </g>
            ))}
            <path
              className="wire"
              d="M98 85 H122"
              markerEnd={`url(#s08arrow-${variant})`}
            />
            <path
              className="wire"
              d="M198 85 H222"
              markerEnd="url(#s08arrow)"
            />
            <path
              className="acc"
              d="M260 108 V138 H60 V108"
              markerEnd={`url(#s08arrowAcc-${variant})`}
            />
            <circle className="dot" cx="98" cy="85" r="2" />
            <circle className="dot" cx="198" cy="85" r="2" />
            <circle className="dot-acc" cx="260" cy="108" r="2" />
            <text x="104" y="128" className="t-dim">
              FEEDBACK
            </text>
            <text x="16" y="38">
              FIG. 08 / BLOCK
            </text>
            <text x="304" y="38" textAnchor="end" className="t-dim">
              GAIN 1.0
            </text>
            <text x="16" y="172" className="t-dim">
              3 STAGES / 1 LOOP
            </text>
            <text x="304" y="172" textAnchor="end" className="t-dim">
              SCALE 1:1
            </text>
          </>
        )}

        {variant === 3 && (
          <>
            <text x="16" y="38" className="t-dim">
              FIG. 08 / TIMING
            </text>
            <text x="304" y="38" textAnchor="end" className="t-dim">
              1 DIV = 8 MS
            </text>
            {[
              { y: 70, label: "CLK", period: 32, cls: "wire" },
              { y: 112, label: "DATA", period: 52, cls: "wire" },
              { y: 154, label: "OUT", period: 72, cls: "acc" },
            ].map((row) => (
              <g key={row.label}>
                <text x="16" y={row.y - 26} className="t-dim">
                  {row.label}
                </text>
                <path className={row.cls} d={square(row.y, row.period)} />
                <line
                  x1="16"
                  y1={row.y + 8}
                  x2="304"
                  y2={row.y + 8}
                  stroke="var(--line)"
                  strokeDasharray="2 4"
                />
              </g>
            ))}
            <line
              x1="218"
              y1="44"
              x2="218"
              y2="170"
              stroke="var(--accent)"
              strokeDasharray="3 3"
            />
            <circle className="dot-acc" cx="218" cy="134" r="2.4" />
            <text x="16" y="172" className="t-dim">
              SAMPLE / 03
            </text>
            <text x="304" y="172" textAnchor="end" className="t-dim">
              LATCH ↑
            </text>
          </>
        )}
      </svg>
    </div>
  );
}
