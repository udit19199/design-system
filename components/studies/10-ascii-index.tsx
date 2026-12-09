const rows = [
  { name: "type", value: 72 },
  { name: "grid", value: 54 },
  { name: "color", value: 31 },
  { name: "motion", value: 48 },
  { name: "voice", value: 100, accent: true },
];

const WIDTH = 28;

export default function AsciiIndex({ variant = 1 }: { variant?: number }) {
  return (
    <div className={`stage s10 v${variant}`}>
      <div className="ascii-head">
        <span>Style index</span>
        <span>5 axes / 100</span>
      </div>
      <div className="ascii-axis">
        <span>0</span>
        <span>25</span>
        <span>50</span>
        <span>75</span>
        <span>100</span>
      </div>
      {variant === 1 && (
        <div className="ascii">
          {rows.map((row) => {
            const filled = Math.round((row.value / 100) * WIDTH);
            return (
              <div className="ascii-line" key={row.name}>
                <span>{row.name}</span>
                <span className="ascii-blocks">
                  <span className={row.accent ? "acc" : "ink"}>{"█".repeat(filled)}</span>
                  <span className="dim">{"░".repeat(WIDTH - filled)}</span>
                </span>
                <span className="ascii-value">{row.value}</span>
              </div>
            );
          })}
        </div>
      )}
      {variant === 2 && (
        <div className="ascii-leaders">
          {rows.map((row) => (
            <div
              className={`ascii-row${row.accent ? " is-acc" : ""}`}
              key={row.name}
            >
              <span>{row.name}</span>
              <span className="lead" />
              <span className="val">{row.value}</span>
            </div>
          ))}
        </div>
      )}
      {variant === 3 && (
        <div className="bars">
          {rows.map((row) => (
            <div className={`bar${row.accent ? " is-acc" : ""}`} key={row.name}>
              <b>{row.value}</b>
              <i style={{ height: `${row.value}%` }} />
              <span>{row.name}</span>
            </div>
          ))}
        </div>
      )}
      <div className="ascii-foot">
        <span>■ Content</span>
        <span className="a">■ Accent</span>
        <span>░ Headroom</span>
      </div>
    </div>
  );
}
