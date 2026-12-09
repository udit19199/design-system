const COLS = 6;
const ROWS = 4;

const cx = (c: number) => +(((c + 0.5) / COLS) * 100).toFixed(2);
const cy = (r: number) => +(((r + 0.5) / ROWS) * 100).toFixed(2);

const cables = [
  { from: [0, 0], to: [3, 1] },
  { from: [1, 2], to: [4, 3] },
  { from: [2, 1], to: [5, 2], acc: true },
];

const cablePath = (from: number[], to: number[]) => {
  const x1 = cx(from[0]);
  const y1 = cy(from[1]);
  const x2 = cx(to[0]);
  const y2 = cy(to[1]);
  const sag = 20 + Math.abs(x2 - x1) * 0.18;
  return `M ${x1} ${y1} C ${x1} ${y1 + sag}, ${x2} ${y2 + sag}, ${x2} ${y2}`;
};

export default function PatchBay({ variant = 1 }: { variant?: number }) {
  if (variant === 2) {
    return (
      <div className={`stage s14 v${variant}`}>
        <div className="jack-detail">
          <div className="jack-big">
            <i />
            <span>J17</span>
          </div>
          <div className="jack-spec">
            <div><span>Jack</span><span>J17</span></div>
            <div><span>Type</span><span>1/4 TRS</span></div>
            <div><span>Normalled</span><span>Yes</span></div>
            <div><span>Signal</span><span className="is-acc">Signal 01</span></div>
            <div><span>Impedance</span><span>10 kΩ</span></div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 3) {
    return (
      <div className={`stage s14 v${variant}`}>
        <div className="route">
          <div className="route-head">
            <span>In</span>
            <span>Out 13–18</span>
          </div>
          {Array.from({ length: 6 }, (_, r) => (
            <div className="route-row" key={r}>
              <span>{String(r + 1).padStart(2, "0")}</span>
              {Array.from({ length: 6 }, (_, c) => {
                const on = (r === 0 && c === 3) || (r === 1 && c === 5) || (r === 2 && c === 1);
                return <i key={c} className={on ? (r === 2 ? "is-acc" : "is-on") : ""} />;
              })}
            </div>
          ))}
          <div className="route-foot">
            <span>3 routes</span>
            <span>1 accent</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`stage s14 v${variant}`}>
      <div className="bay">
        <div className="bay-head">
          <span>Patch / 14</span>
          <span>Normalled</span>
        </div>
        <div className="bay-jacks">
          {Array.from({ length: COLS * ROWS }, (_, i) => (
            <span className={`jack${i === 5 || i === 17 ? " is-acc" : ""}`} key={i}>
              <i />
            </span>
          ))}
          <svg className="bay-cables" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {cables.map((cable, i) => (
              <path key={i} d={cablePath(cable.from, cable.to)} className={cable.acc ? "cable is-acc" : "cable"} />
            ))}
          </svg>
        </div>
        <div className="bay-foot">
          <span>In 01–12</span>
          <span>Out 13–24</span>
        </div>
      </div>
    </div>
  );
}
