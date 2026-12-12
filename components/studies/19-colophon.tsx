export default function Colophon({ variant = 1 }: { variant?: number }) {
  if (variant === 2) {
    return (
      <div className={`stage s19 v${variant}`}>
        <div className="col-table">
          <div className="col-head"><span>Production</span><span>Vol. 01</span></div>
          {[
            ["Typefaces", "Inter / Instrument Serif / IBM Plex Mono"],
            ["Paper", "Surface oklch 0.213"],
            ["Grid", "22 px / 2 px radius"],
            ["Accent", "Signal 01 / oklch 0.662 0.162 262.5"],
            ["Edition", "20 studies / 3 versions"],
            ["Built", "09 Dec 2026"],
          ].map(([k, v]) => (
            <div className="col-row" key={k}>
              <span>{k}</span>
              <span>{v}</span>
            </div>
          ))}
          <div className="col-foot"><span>Style Lab</span><span>End / 19</span></div>
        </div>
      </div>
    );
  }

  if (variant === 3) {
    return (
      <div className={`stage s19 v${variant}`}>
        <div className="fin">Fin.</div>
        <div className="fin-meta">
          <span>Set in Inter, Instrument Serif and IBM Plex Mono</span>
          <span>One accent / 2026</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`stage s19 v${variant}`}>
      <div className="colophon">
        <div className="col-mark">SL</div>
        <div className="col-title">Style Lab</div>
        <div className="col-sub">Vol. 01 / 2026</div>
        <p className="col-body">
          Set in Inter, Instrument Serif and IBM Plex Mono. Built on a 22 px grid with a 2 px radius. One accent
          throughout: Signal 01, oklch(0.662 0.162 262.5).
        </p>
        <div className="col-rule" />
        <div className="col-bottom">
          <span>20 studies / one accent</span>
          <span>End</span>
        </div>
      </div>
    </div>
  );
}
