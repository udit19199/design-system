const CX = 160;
const CY = 90;

const polar = (angle: number, r: number) => {
  const rad = (angle * Math.PI) / 180;
  return {
    x: +(CX + r * Math.sin(rad)).toFixed(2),
    y: +(CY - r * Math.cos(rad)).toFixed(2),
  };
};

const axes = [
  { label: "TYPE", value: 0.86 },
  { label: "GRID", value: 0.58 },
  { label: "COLOR", value: 0.34 },
  { label: "MOTION", value: 0.52 },
  { label: "VOICE", value: 1 },
  { label: "SPACE", value: 0.64 },
  { label: "LINE", value: 0.46 },
  { label: "ACCENT", value: 0.72 },
];

export default function PolarIndex({ variant = 1 }: { variant?: number }) {
  return (
    <div className={`stage s17 v${variant}`}>
      <svg viewBox="0 0 320 180" aria-label="Radial index of eight axes">
        {variant === 1 && (
          <>
            <circle className="ring" cx="160" cy="92" r="28" />
            <circle className="ring" cx="160" cy="92" r="44" />
            <circle className="ring" cx="160" cy="92" r="60" />
            <line className="spoke" x1="160" y1="92" x2="160" y2="32" />
            <line className="spoke" x1="160" y1="92" x2="202.4" y2="49.6" />
            <line className="spoke-acc" x1="160" y1="92" x2="220" y2="92" />
            <line className="spoke" x1="160" y1="92" x2="202.4" y2="134.4" />
            <line className="spoke" x1="160" y1="92" x2="160" y2="152" />
            <line className="spoke" x1="160" y1="92" x2="117.6" y2="134.4" />
            <line className="spoke" x1="160" y1="92" x2="100" y2="92" />
            <line className="spoke" x1="160" y1="92" x2="117.6" y2="49.6" />
            <circle className="node" cx="160" cy="32" r="1.8" />
            <circle className="node" cx="202.4" cy="49.6" r="1.8" />
            <circle className="node-acc" cx="220" cy="92" r="3" />
            <circle className="node" cx="202.4" cy="134.4" r="1.8" />
            <circle className="node" cx="160" cy="152" r="1.8" />
            <circle className="node" cx="117.6" cy="134.4" r="1.8" />
            <circle className="node" cx="100" cy="92" r="1.8" />
            <circle className="node" cx="117.6" cy="49.6" r="1.8" />
            <circle className="core" cx="160" cy="92" r="13" />
            <text className="core-text" x="160" y="94" textAnchor="middle">
              S/01
            </text>
            <text x="160" y="16" textAnchor="middle">
              TYPE
            </text>
            <text x="211" y="40" textAnchor="start">
              GRID
            </text>
            <text x="232" y="94" textAnchor="start" className="t-acc">
              ACCENT
            </text>
            <text x="211" y="146" textAnchor="start">
              LINE
            </text>
            <text x="160" y="168" textAnchor="middle">
              COLOR
            </text>
            <text x="109" y="146" textAnchor="end">
              MOTION
            </text>
            <text x="88" y="94" textAnchor="end">
              SPACE
            </text>
            <text x="109" y="40" textAnchor="end">
              VOICE
            </text>
            <text className="cap" x="16" y="172">
              8 AXES / 1 ACCENT
            </text>
          </>
        )}
        {variant === 2 && (
          <>
            <circle className="ring" cx={CX} cy={CY} r="44" />
            <circle className="ring" cx={CX} cy={CY} r="56" />
            <circle className="ring" cx={CX} cy={CY} r="66" />
            {Array.from({ length: 72 }, (_, i) => {
              const angle = i * 5;
              const major = i % 9 === 0;
              const acc = i === 18;
              const a = polar(angle, major ? 50 : 56);
              const b = polar(angle, 66);
              return (
                <line
                  key={i}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={
                    acc
                      ? "var(--accent)"
                      : major
                        ? "var(--ink)"
                        : "var(--ink-3)"
                  }
                  strokeWidth={acc ? 1.6 : major ? 1 : 0.5}
                />
              );
            })}
            <circle className="core" cx={CX} cy={CY} r="9" />
            <text className="core-text" x={CX} y={CY + 1.8} textAnchor="middle">
              S/01
            </text>
            <text x={CX} y="12" textAnchor="middle">
              N
            </text>
            <text x="304" y={CY + 2} textAnchor="end">
              E
            </text>
            <text x={CX} y="172" textAnchor="middle">
              S
            </text>
            <text x="16" y={CY + 2}>
              W
            </text>
            <text className="cap" x="16" y="26">
              72 TICKS / 5°
            </text>
          </>
        )}
        {variant === 3 && (
          <>
            {[20, 40, 58].map((r) => (
              <polygon
                key={r}
                className="ring"
                points={axes
                  .map((_, i) => {
                    const p = polar(i * 45, r);
                    return `${p.x},${p.y}`;
                  })
                  .join(" ")}
              />
            ))}
            {axes.map((axis, i) => {
              const p = polar(i * 45, 58);
              return (
                <line
                  key={axis.label}
                  className="spoke"
                  x1={CX}
                  y1={CY}
                  x2={p.x}
                  y2={p.y}
                />
              );
            })}
            <polygon
              points={axes
                .map((axis, i) => {
                  const p = polar(i * 45, 58 * axis.value);
                  return `${p.x},${p.y}`;
                })
                .join(" ")}
              fill="color-mix(in srgb, var(--accent) 18%, transparent)"
              stroke="var(--accent)"
              strokeWidth="1.2"
            />
            {axes.map((axis, i) => {
              const p = polar(i * 45, 58 * axis.value);
              return (
                <circle
                  key={axis.label}
                  cx={p.x}
                  cy={p.y}
                  r="1.8"
                  fill="var(--accent)"
                />
              );
            })}
            {axes.map((axis, i) => {
              const p = polar(i * 45, 70);
              return (
                <text
                  key={axis.label}
                  x={p.x}
                  y={p.y + 2}
                  textAnchor="middle"
                  className={axis.value === 1 ? "t-acc" : ""}
                >
                  {axis.label}
                </text>
              );
            })}
            <circle className="core" cx={CX} cy={CY} r="9" />
            <text className="core-text" x={CX} y={CY + 1.8} textAnchor="middle">
              S/01
            </text>
            <text className="cap" x="16" y="172">
              PROFILE / 08 AXES
            </text>
          </>
        )}
      </svg>
    </div>
  );
}
