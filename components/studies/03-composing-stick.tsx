const sorts = [
  { g: "S", size: "72" },
  { g: "T", size: "72" },
  { g: "Y", size: "72", acc: true },
  { g: "L", size: "72" },
  { g: "E", size: "72" },
];

const caseGlyphs = "abcdefghijklmnopqrstuvwx".split("");

export default function ComposingStick({ variant = 1 }: { variant?: number }) {
  if (variant === 2) {
    return (
      <div className={`stage s03 v${variant}`}>
        <div className="case-head">
          <span>Typecase / 24</span>
          <span>Lower</span>
        </div>
        <div className="case-grid">
          {caseGlyphs.map((g, i) => (
            <div
              className={`case-cell${i === 7 ? " is-acc" : ""}${i === 3 || i === 12 ? " v-hatch" : ""}${i === 18 ? " v-dot" : ""}`}
              key={g}
            >
              <span>{g}</span>
              <i>{String(i + 1).padStart(2, "0")}</i>
            </div>
          ))}
        </div>
        <div className="case-foot">
          <span>Compartment key</span>
          <span>One accent sort</span>
        </div>
      </div>
    );
  }

  if (variant === 3) {
    return (
      <div className={`stage s03 v${variant}`}>
        <div className="sort-big">
          <span className="sort-big-glyph">R</span>
          <span className="sort-big-nick" />
          <span className="sort-dim dim-a" />
          <span className="sort-dim dim-b" />
        </div>
        <div className="sort-notes">
          <div><span>Face</span><span>Serif / 72</span></div>
          <div><span>Body</span><span>18 pt</span></div>
          <div><span>Nick</span><span>0.4 mm</span></div>
          <div><span>Shoulder</span><span>2.1 mm</span></div>
          <div><span>Material</span><span>Type metal</span></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`stage s03 v${variant}`}>
      <div className="stick">
        <div className="stick-head">
          <span>Composing stick</span>
          <span>5 sorts / 72</span>
        </div>
        <div className="stick-sorts">
          {sorts.map((sort, i) => (
            <div className={`sort${sort.acc ? " is-acc" : ""}`} key={i}>
              <span className="sort-glyph">{sort.g}</span>
              <span className="sort-size">{sort.size}</span>
              <span className="sort-nick" />
            </div>
          ))}
        </div>
        <div className="stick-gauge">
          {Array.from({ length: 21 }, (_, i) => (
            <i key={i} className={i % 5 === 0 ? "is-major" : ""} />
          ))}
        </div>
      </div>
      <div className="stick-cap">
        <span>Stick / locked</span>
        <span>One accent sort</span>
      </div>
    </div>
  );
}
