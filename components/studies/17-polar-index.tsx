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
  if (variant === 1) {
    return (
      <div className={`stage s17 v${variant}`}>
        <div className="axis-table">
          <div className="ax-head">
            <span>Axis</span>
            <span>Value</span>
            <span />
          </div>
          {axes.map((axis) => (
            <div className={`ax-row${axis.value === 1 ? " is-acc" : ""}`} key={axis.label}>
              <span className="ax-name">{axis.label}</span>
              <span className="ax-num">{axis.value.toFixed(2)}</span>
              <span className="ax-bar">
                <i style={{ width: `${axis.value * 100}%` }} />
              </span>
            </div>
          ))}
          <div className="ax-foot">
            <span>8 axes</span>
            <span>Mean 0.64</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`stage s17 v${variant}`}>
      <svg viewBox="0 0 320 180" aria-label="Radial index of eight axes">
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
