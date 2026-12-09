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
            <rect x="12" y="12" width="296" height="156" className="frame" />
            {dots.map((dot, i) => (
              <circle
                key={i}
                cx={dot.x.toFixed(2)}
                cy={dot.y.toFixed(2)}
                r={dot.r.toFixed(2)}
                fill={dot.acc ? "var(--accent)" : "var(--ink)"}
                opacity={dot.acc ? 1 : 0.55}
              />
            ))}
            <text x="16" y="26">
              FIELD / RADIAL
            </text>
            <text x="304" y="158" textAnchor="end">
              DECAY 1.0
            </text>
          </>
        )}
        {variant === 3 && (
          <>
            <rect x="12" y="12" width="296" height="156" className="frame" />
            {["0", "5"].flatMap((digit, di) =>
              glyph[digit].flatMap((row, ry) =>
                row
                  .split("")
                  .map((on, rx) =>
                    on === "1" ? (
                      <circle
                        key={`${digit}-${ry}-${rx}`}
                        cx={72 + (di * 6 + rx) * 18}
                        cy={36 + ry * 18}
                        r={6}
                        fill={ry === 3 ? "var(--accent)" : "var(--ink)"}
                      />
                    ) : null,
                  ),
              ),
            )}
            <text x="16" y="158">
              GLYPH / 05
            </text>
            <text x="304" y="158" textAnchor="end">
              GRID 18
            </text>
          </>
        )}
      </svg>
    </div>
  );
}
