const minis = [
  { serial: "SER 2026-0001", name: "SIGNAL", code: "UD-01" },
  { serial: "SER 2026-0002", name: "GRID", code: "UD-02" },
  { serial: "SER 2026-0003", name: "TYPE", code: "UD-03" },
];

const LabelBody = () => (
  <>
    <div className="label-top">
      <span>Style Lab</span>
      <span>UD-01</span>
    </div>
    <div className="label-mid">
      <strong>SIGNAL</strong>
      <span className="label-sq" />
    </div>
    <div className="barcode" />
    <div className="label-bottom">
      <span>SER 2026-0001</span>
      <span>Surface / Ink</span>
    </div>
  </>
);

export default function SerialLabel({ variant = 1 }: { variant?: number }) {
  if (variant === 3) {
    return (
      <div className={`stage s16 v${variant}`}>
        <span className="cutline" />
        <div className="label-sheet">
          {minis.map((mini, i) => (
            <div className="label-mini" key={mini.serial}>
              <div className="label-top">
                <span>Style Lab</span>
                <span>{mini.code}</span>
              </div>
              <div className="label-mini-mid">
                <strong>{mini.name}</strong>
                <span className="label-sq" />
              </div>
              <div className="barcode" />
              <div className="label-bottom">
                <span>{mini.serial}</span>
                <span>{i + 1} / 3</span>
              </div>
            </div>
          ))}
        </div>
        <div className="label-sub">Sheet / 03</div>
      </div>
    );
  }

  if (variant === 2) {
    return (
      <div className={`stage s16 v${variant}`}>
        <div className="device">
          <div className="device-top">
            <span>UD-01</span>
            <span>Signal</span>
          </div>
          <div className="device-grille" />
          <div className="label-main is-applied">
            <LabelBody />
          </div>
          <div className="device-foot">
            <span>SER 2026-0001</span>
            <span>Made in 2026</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`stage s16 v${variant}`}>
      <span className="cutline" />
      <div className="label-main">
        <LabelBody />
      </div>
      <div className="label-sub">Property of Udit · Accent 01</div>
      <span className="stamp">01</span>
    </div>
  );
}
