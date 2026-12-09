const entries = [
  { v: "0.4.0", date: "09 Dec", tag: "Type", note: "Instrument Serif in, Iowan italic out", acc: true },
  { v: "0.3.0", date: "02 Dec", tag: "Grid", note: "22 px grid, 2 px radius" },
  { v: "0.2.0", date: "24 Nov", tag: "Color", note: "One accent: Signal 01" },
  { v: "0.1.0", date: "12 Nov", tag: "Base", note: "First 20 studies" },
];

export default function Changelog({ variant = 1 }: { variant?: number }) {
  if (variant === 2) {
    return (
      <div className={`stage s15 v${variant}`}>
        <div className="timeline">
          {entries.map((entry) => (
            <div className={`tl-row${entry.acc ? " is-acc" : ""}`} key={entry.v}>
              <span className="tl-dot" />
              <span className="tl-v">{entry.v}</span>
              <span className="tl-meta">{entry.date} / {entry.tag}</span>
              <span className="tl-note">{entry.note}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 3) {
    return (
      <div className={`stage s15 v${variant}`}>
        <div className="release">
          <div className="release-head">
            <span className="release-v">0.4.0</span>
            <span className="release-date">09 Dec 2026</span>
            <span className="release-tag">Type</span>
          </div>
          <div className="release-body">
            <div><span className="mark-add">+</span><span>Instrument Serif added to the roster</span></div>
            <div><span className="mark-add">+</span><span>25 pair permutations, 125 stacks</span></div>
            <div><span className="mark-chg">~</span><span>Mono set to IBM Plex</span></div>
            <div><span className="mark-del">−</span><span>Iowan Old Style italic removed</span></div>
            <div><span className="mark-chg">~</span><span>Rating keys now per revision</span></div>
          </div>
          <div className="release-foot">
            <span>5 changes</span>
            <span>3 added / 2 changed</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`stage s15 v${variant}`}>
      <div className="log">
        <div className="log-head">
          <span>Changelog</span>
          <span>V 0.4.0</span>
        </div>
        {entries.map((entry) => (
          <div className={`log-entry${entry.acc ? " is-acc" : ""}`} key={entry.v}>
            <span className="log-v">{entry.v}</span>
            <span className="log-date">{entry.date}</span>
            <span className="log-tag">{entry.tag}</span>
            <span className="log-note">{entry.note}</span>
          </div>
        ))}
        <div className="log-foot">
          <span>4 releases</span>
          <span>Vol. 01</span>
        </div>
      </div>
    </div>
  );
}
