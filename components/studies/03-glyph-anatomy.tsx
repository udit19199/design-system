const specs = [
  {
    glyph: "A",
    tail: "a",
    tailMono: false,
    base: 2,
    measure: "SCALE 72 / 96",
    guides: [
      ["CAP", 33],
      ["X-HEIGHT", 44],
      ["BASELINE", 67.5],
      ["DESC", 84],
    ],
  },
  {
    glyph: "g",
    tail: "",
    tailMono: false,
    base: 2,
    measure: "SCALE 96 / 96",
    guides: [
      ["ASC", 26],
      ["X-HEIGHT", 46],
      ["BASELINE", 70],
      ["DESC", 90],
    ],
  },
  {
    glyph: "A",
    tail: "a",
    tailMono: true,
    base: 1,
    measure: "SERIF / MONO",
    guides: [
      ["CAP", 33],
      ["BASELINE", 67.5],
    ],
  },
];

export default function GlyphAnatomy({ variant = 1 }: { variant?: number }) {
  const spec = specs[variant - 1] ?? specs[0];
  return (
    <div className={`stage s03 v${variant}`}>
      <span className="glyph">
        {spec.glyph}
        {spec.tail && (
          <span className={`a${spec.tailMono ? " is-mono" : ""}`}>
            {spec.tail}
          </span>
        )}
      </span>
      {spec.guides.map(([name, top], i) => (
        <span
          key={name}
          className={`guide${i === spec.base ? " base" : ""}`}
          style={{ top: `${top}%` }}
        >
          <i>{name}</i>
        </span>
      ))}
      <span className="measure">{spec.measure}</span>
    </div>
  );
}
