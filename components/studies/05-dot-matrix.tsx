const field = (step: number, maxR: number) => {
  const dots: { x: number; y: number; r: number; acc: boolean }[] = [];
  for (let y = step / 2; y < 180; y += step) {
    for (let x = step / 2; x < 320; x += step) {
      const d = Math.hypot(x - 160, y - 90);
      const r = maxR * (1 - d / 112);
      if (r < 0.4) continue;
      dots.push({ x, y, r, acc: Math.abs(d - 58) < 3.5 });
    }
  }
  return dots;
};

const glyph: Record<string, string[]> = {
  "0": ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  "5": ["11111", "10000", "10000", "11110", "00001", "00001", "11111"],
};

const PITCH = 16;
const DM_COLS = 11;
const DM_ROWS = 7;
const dmX = (320 - (DM_COLS - 1) * PITCH) / 2;
const dmY = (180 - (DM_ROWS - 1) * PITCH) / 2;

const dmCells = ["0", "5"].flatMap((digit, di) =>
  glyph[digit].flatMap((row, ry) =>
    row.split("").map((on, rx) => ({
      x: dmX + (di * 6 + rx) * PITCH,
      y: dmY + ry * PITCH,
      on: on === "1",
      acc: di === 1 && rx === 1 && ry === 3,
    })),
  ),
);

const bars = [3, 5, 6, 4, 7, 5, 8, 6, 4, 7, 5, 3];

export default function DotMatrix({ variant = 1 }: { variant?: number }) {
  const dots = field(9, 3.4);
  return (
    <div className={`stage s05 dark v${variant}`}>
      <svg viewBox="0 0 320 180" aria-label="Dotted waveform display">
        {variant === 1 && (
          <>
            <defs>
              <pattern
                id="s05dots"
                width="9"
                height="9"
                patternUnits="userSpaceOnUse"
              >
                <circle
                  cx="4.5"
                  cy="4.5"
                  r=".9"
                  fill="var(--ink)"
                  opacity=".17"
                />
              </pattern>
              <clipPath id="s05clip">
                <rect x="126" y="0" width="86" height="180" />
              </clipPath>
            </defs>
            <rect width="320" height="180" fill="url(#s05dots)" />
            <rect x="12" y="12" width="296" height="134" className="frame" />
            <line x1="12" y1="112" x2="308" y2="112" className="base" />
            <line
              x1="12"
              y1="128"
              x2="308"
              y2="128"
              className="tick"
              opacity=".14"
            />
            <path
              className="wave-dim"
              d="M16 118 C44 118 44 62 72 62 S100 118 128 118 S156 40 184 40 S212 112 240 112 S268 72 304 72"
            />
            <path
              className="wave-acc"
              clipPath="url(#s05clip)"
              d="M16 118 C44 118 44 62 72 62 S100 118 128 118 S156 40 184 40 S212 112 240 112 S268 72 304 72"
            />
            <text x="16" y="158">
              CH1 · 500 MV
            </text>
            <text x="304" y="158" textAnchor="end">
              T+0.04 S
            </text>
            <text x="16" y="26">
              SIGNAL / 05
            </text>
          </>
        )}
        {variant === 2 && (
          <>
            <defs>
              <pattern
                id="s05grid"
                width={PITCH}
                height={PITCH}
                patternUnits="userSpaceOnUse"
              >
                <circle cx="1" cy="1" r=".7" fill="var(--ink)" opacity=".12" />
              </pattern>
            </defs>
            <rect x="12" y="12" width="296" height="156" className="frame" />
            <rect x="12" y="12" width="296" height="156" fill="url(#s05grid)" />
            {dmCells.map((cell, i) => (
              <circle
                key={i}
                cx={cell.x}
                cy={cell.y}
                r={cell.on ? 5.6 : 1.1}
                fill={cell.acc ? "var(--accent)" : "var(--ink)"}
                opacity={cell.on ? (cell.acc ? 1 : 0.9) : 0.25}
              />
            ))}
            <circle cx={dmX + 7 * PITCH} cy={dmY + 3 * PITCH} r="9" className="dm-ring" />
            <line x1={dmX + 7 * PITCH} y1={dmY + 3 * PITCH} x2="300" y2="28" className="dm-lead" />
            <text x="300" y="26" textAnchor="end">07 / 03</text>
            <text x="16" y="26">DOT / MATRIX</text>
            <text x="16" y="158">5 × 7 FONT</text>
            <text x="304" y="158" textAnchor="end">CELL 16</text>
          </>
        )}
        {variant === 3 && (
          <>
            <rect x="12" y="12" width="296" height="156" className="frame" />
            <text x="16" y="28">LEVEL / DB</text>
            <text x="304" y="28" textAnchor="end">PEAK 08</text>
            {bars.map((h, i) => {
              const x = 34 + i * 22;
              return (
                <g key={i} className={h === 8 ? "is-peak" : ""}>
                  {Array.from({ length: h }, (_, j) => (
                    <circle
                      key={j}
                      cx={x}
                      cy={148 - j * 8.5}
                      r="2.7"
                      fill={h === 8 ? "var(--accent)" : "var(--ink)"}
                      opacity={h === 8 ? 1 : 0.6}
                    />
                  ))}
                  <text x={x} y={162} textAnchor="middle" className="dm-num">
                    {String(i).padStart(2, "0")}
                  </text>
                </g>
              );
            })}
            <line x1="28" y1="152" x2="292" y2="152" className="base" />
            <line x1="24" y1="152" x2="24" y2="44" className="tick" />
            {[0, 2, 4, 6, 8].map((v) => (
              <line key={v} x1="21" y1={152 - v * 8.5} x2="27" y2={152 - v * 8.5} className="tick" />
            ))}
            <text x="304" y="158" textAnchor="end">12 CH</text>
          </>
        )}
      </svg>
    </div>
  );
}
