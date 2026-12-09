const layers = [
  { key: "cap", name: "Cap", material: "ABS", mm: "1.20", h: "18%" },
  { key: "dome", name: "Dome", material: "Rubber", mm: "0.80", h: "10%" },
  { key: "contact", name: "Contact", material: "Gold", mm: "0.20", h: "4%" },
  { key: "pcb", name: "PCB", material: "FR4", mm: "1.60", h: "26%" },
];

export default function ExplodedKey({ variant = 1 }: { variant?: number }) {
  if (variant === 2) {
    return (
      <div className={`stage s06 v${variant}`}>
        <div className="xsect">
          <div className="xs-title">
            <span>Section A–A</span>
            <span>Key / 4.0</span>
          </div>
          <div className="xs-body">
            <div className="xs-dim">
              <i />
              <span>4.0 MM</span>
            </div>
            <div className="xs-stack">
              {layers.map((layer) => (
                <div className={`xs-layer l-${layer.key}`} key={layer.key} style={{ height: layer.h }}>
                  <span>{layer.name}</span>
                  <i>{layer.material}</i>
                </div>
              ))}
              <div className="xs-pins">
                <i />
                <i />
              </div>
            </div>
          </div>
          <div className="xs-foot">
            <span>Scale 4:1</span>
            <span>4 parts</span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 3) {
    return (
      <div className={`stage s06 v${variant}`}>
        <div className="bom">
          <div className="bom-head">
            <span>Layer</span>
            <span>Material</span>
            <span>MM</span>
          </div>
          {layers.map((layer) => (
            <div className="bom-row" key={layer.key}>
              <span>{layer.name}</span>
              <span>{layer.material}</span>
              <span>{layer.mm}</span>
            </div>
          ))}
          <div className="bom-total">
            <span>Total</span>
            <span>3.80</span>
          </div>
          <div className="bom-note">
            <span>Tolerance ±0.05</span>
            <span>Finish / matte</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`stage s06 v${variant}`}>
      <div className="explode">
        <span className="axis"></span>
        <div className="dim">
          <span>4.0 MM</span>
        </div>
        <div className="layer cap"></div>
        <div className="layer dome"></div>
        <div className="layer base">
          <span className="pin p1"></span>
          <span className="pin p2"></span>
        </div>
        <span className="lbl l1">
          Cap <b>ABS</b>
        </span>
        <span className="lbl l2">
          Dome <b>Rubber</b>
        </span>
        <span className="lbl l3">
          Contact <b>Gold</b>
        </span>
      </div>
    </div>
  );
}
