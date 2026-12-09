const captions = ["Accent ring", "Line field", "Block field"];

export default function Halftone({ variant = 1 }: { variant?: number }) {
  const dots: { x: number; y: number; r: number; acc: boolean }[] = [];
  for (let y = 8; y < 196; y += 8) {
    for (let x = 8; x < 316; x += 8) {
      const d = Math.hypot(x - 160, y - 100);
      const r = 3.9 * (1 - d / 105);
      if (r < 0.45) continue;
      dots.push({ x, y, r, acc: d > 52 && d < 58 });
    }
  }
  const lines: { y: number; w: number; acc: boolean }[] = [];
  for (let y = 6; y < 198; y += 6) {
    const d = Math.abs(y - 100);
    const w = 4.6 * (1 - d / 100);
    if (w < 0.4) continue;
    lines.push({ y, w, acc: d > 52 && d < 58 });
  }
  const blocks: { x: number; y: number; s: number; acc: boolean }[] = [];
  for (let y = 8; y < 196; y += 10) {
    for (let x = 8; x < 316; x += 10) {
      const d = Math.hypot(x - 160, y - 100);
      const s = 7.4 * (1 - d / 112);
      if (s < 0.5) continue;
      blocks.push({ x, y, s, acc: d > 52 && d < 58 });
    }
  }
  return (
    <div className={`stage s14 v${variant}`}>
      <svg
        className="halftone"
        viewBox="0 0 320 200"
        aria-label="Halftone dot field"
      >
        <line className="ht-hair" x1="160" y1="0" x2="160" y2="200" />
        <line className="ht-hair" x1="0" y1="100" x2="320" y2="100" />
        {variant === 1 &&
          dots.map((dot, i) => (
            <circle
              key={i}
              cx={dot.x}
              cy={dot.y}
              r={dot.r.toFixed(2)}
              fill={dot.acc ? "var(--accent)" : "var(--ink)"}
            />
          ))}
        {variant === 2 &&
          lines.map((line, i) => (
            <line
              key={i}
              x1="4"
              y1={line.y}
              x2="316"
              y2={line.y}
              stroke={line.acc ? "var(--accent)" : "var(--ink)"}
              strokeWidth={line.w.toFixed(2)}
            />
          ))}
        {variant === 3 &&
          blocks.map((block, i) => (
            <rect
              key={i}
              x={(block.x - block.s / 2).toFixed(2)}
              y={(block.y - block.s / 2).toFixed(2)}
              width={block.s.toFixed(2)}
              height={block.s.toFixed(2)}
              fill={block.acc ? "var(--accent)" : "var(--ink)"}
            />
          ))}
      </svg>
      <span className="ht-cap">
        Field / 14 · <b>{captions[variant - 1]}</b>
      </span>
    </div>
  );
}
