const ticks = Array.from({ length: 41 }, (_, i) => i);

export default function Gauge({ variant = 1 }: { variant?: number }) {
  if (variant === 2) {
    return (
      <div className={`stage s09 v${variant}`}>
        <div className="cal">
          <div className="cal-head">
            <span>Output</span>
            <span>Cal / 09</span>
          </div>
          <div className="cal-num">
            68.0<span>%</span>
          </div>
          <div className="cal-scale">
            {ticks.map((i) => (
              <i key={i} className={i % 5 === 0 ? "is-major" : ""} />
            ))}
            <b style={{ left: "68%" }} />
          </div>
          <div className="cal-labels">
            <span>0</span>
            <span>25</span>
            <span>50</span>
            <span>75</span>
            <span>100</span>
          </div>
          <div className="cal-foot">
            <span>Span 100</span>
            <span>±0.5</span>
            <span className="is-acc">Pass</span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 3) {
    return (
      <div className={`stage s09 v${variant}`}>
        <div className="ladder">
          <div className="ladder-scale">
            {ticks.map((i) => (
              <i key={i} className={i % 5 === 0 ? "is-major" : ""} />
            ))}
            <b style={{ bottom: "68%" }} />
          </div>
          <div className="ladder-labels">
            <span>100</span>
            <span>75</span>
            <span>50</span>
            <span>25</span>
            <span>0</span>
          </div>
          <div className="ladder-read">
            <strong>68</strong>
            <span>Out / %</span>
            <em>+12 from ref</em>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`stage s09 v${variant}`}>
      <div className="gauge">
        <div className="gauge-clip">
          <div className="dial">
            <div className="ticks"></div>
            <div className="arc"></div>
            <div className="needle"></div>
          </div>
        </div>
        <div className="hub"></div>
        <div className="scale">
          <span className="n0">0</span>
          <span className="n25">25</span>
          <span className="n50">50</span>
          <span className="n75">75</span>
          <span className="n100">100</span>
        </div>
      </div>
      <div className="readout">
        <strong>68</strong>
        <span>OUTPUT / %</span>
      </div>
    </div>
  );
}
