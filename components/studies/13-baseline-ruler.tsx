const polar = (angle: number, r: number) => {
  const rad = (angle * Math.PI) / 180;
  return { x: +(160 + r * Math.sin(rad)).toFixed(2), y: +(100 - r * Math.cos(rad)).toFixed(2) };
};

export default function BaselineRuler({ variant = 1 }: { variant?: number }) {
  if (variant === 2) {
    return (
      <div className={`stage s13 v${variant}`}>
        <div className="lead-gauge">
          <div className="lead-scale">
            {Array.from({ length: 13 }, (_, i) => (
              <i key={i} className={i % 2 === 0 ? "is-major" : ""} />
            ))}
          </div>
          <div className="lead-lines">
            {[0, 1, 2, 3, 4].map((i) => (
              <p key={i} className={i === 2 ? "is-acc" : ""}>Handgloves and the quick brown fox</p>
            ))}
          </div>
          <div className="lead-bracket">
            <span>24</span>
          </div>
        </div>
        <div className="ruler-cap">
          <span>Leading / 24</span>
          <span>5 lines</span>
        </div>
      </div>
    );
  }

  if (variant === 3) {
    return (
      <div className={`stage s13 v${variant}`}>
        <svg viewBox="0 0 320 180" aria-label="Protractor for a baseline">
          <circle className="proto-ring" cx="160" cy="100" r="62" />
          {Array.from({ length: 37 }, (_, i) => {
            const angle = -90 + i * 5;
            const major = i % 6 === 0;
            const a = polar(angle, major ? 54 : 58);
            const b = polar(angle, 62);
            return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={major ? "proto-tick is-major" : "proto-tick"} />;
          })}
          {[-60, -30, 0, 30, 60].map((angle) => {
            const p = polar(angle, 44);
            return <text key={angle} x={p.x} y={p.y} textAnchor="middle" className="proto-num">{angle}°</text>;
          })}
          <g transform="rotate(-12 160 100)">
            <line x1="50" y1="100" x2="270" y2="100" className="proto-base" />
            <text x="160" y="94" textAnchor="middle" className="proto-word">baseline</text>
          </g>
          <line x1="160" y1="100" x2="160" y2="38" className="proto-needle" />
          <circle cx="160" cy="100" r="3" className="proto-hub" />
          <text x="16" y="172" className="proto-cap">ANGLE / −12°</text>
          <text x="304" y="172" textAnchor="end" className="proto-cap">R 62</text>
        </svg>
      </div>
    );
  }

  return (
    <div className={`stage s13 v${variant}`}>
      <div className="spec-line">Handgloves</div>
      <div className="ruler">
        <div className="ruler-ticks">
          {Array.from({ length: 41 }, (_, i) => (
            <i key={i} className={i % 10 === 0 ? "is-major" : i % 5 === 0 ? "is-mid" : ""} />
          ))}
        </div>
        <div className="ruler-nums">
          <span>0</span>
          <span>10</span>
          <span>20</span>
          <span>30</span>
          <span>40</span>
        </div>
      </div>
      <div className="ruler-cap">
        <span>Cap 0.72</span>
        <span>X 0.48</span>
        <span>Base 0</span>
        <span>Desc 0.21</span>
      </div>
    </div>
  );
}
