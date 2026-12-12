const rows = [
  { name: "surface", nominal: "0.213 0.002 95", tol: "±0", unit: "oklch" },
  { name: "content", nominal: "0.964 0.003 95", tol: "±0", unit: "oklch" },
  { name: "line", nominal: "0.329 0.007 95", tol: "±0", unit: "oklch" },
  { name: "accent", nominal: "SIGNAL-01", tol: "±0", unit: "oklch", acc: true },
  { name: "type", nominal: "MONO / 10", tol: "±0", unit: "px" },
  { name: "grid", nominal: "22", tol: "±0", unit: "px" },
  { name: "radius", nominal: "2", tol: "±0", unit: "px" },
  { name: "weight", nominal: "500", tol: "±25", unit: "—" },
  { name: "tracking", nominal: "-0.01", tol: "±0", unit: "em" },
];

export default function Datasheet({ variant = 1 }: { variant?: number }) {
  if (variant === 3) {
    const left = rows.slice(0, 4);
    const right = rows.slice(4);
    return (
      <div className={`stage s02 v${variant}`}>
        <div className="pinout">
          <div className="pin-col">
            {left.map((row) => (
              <div className={`pin${row.acc ? " is-acc" : ""}`} key={row.name}>
                <span>{row.name}</span>
                <b>{row.nominal}</b>
                <i />
              </div>
            ))}
          </div>
          <div className="chip">
            <span className="chip-mark">S–01</span>
            <span className="chip-sub">Style Lab</span>
            <span className="chip-dot" />
          </div>
          <div className="pin-col is-right">
            {right.map((row) => (
              <div className="pin" key={row.name}>
                <i />
                <span>{row.name}</span>
                <b>{row.nominal}</b>
              </div>
            ))}
          </div>
        </div>
        <div className="pinout-foot">
          <span>8 pins / 1 accent</span>
          <span>PKG 01</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`stage s02 v${variant}`}>
      <div className="spec">
        <div className="spec-title">
          <span>Style / Datasheet</span>
          <span>Rev. 01</span>
        </div>
        <div className="spec-row head">
          <span>Parameter</span>
          <span>Nominal</span>
          <span>Tol</span>
          <span>Unit</span>
        </div>
        {rows.map((row) => (
          <div className={`spec-row${row.acc ? " is-accent" : ""}`} key={row.name}>
            <span>{row.name}</span>
            <span>{row.nominal}</span>
            <span>{row.tol}</span>
            <span>{row.unit}</span>
          </div>
        ))}
        <div className="spec-note">
          <span>All values nominal at 20°C</span>
          <span>Sheet 1 / 1</span>
        </div>
      </div>
    </div>
  );
}
