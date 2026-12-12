"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { interactions } from "@/components/interactions";
import { blueDirections, typeDirections } from "./directions";

type TypeId = (typeof typeDirections)[number]["id"];
type BlueId = (typeof blueDirections)[number]["id"];

export default function Lab() {
  const [typeId, setTypeId] = useState<TypeId>("instrument");
  const [blueId, setBlueId] = useState<BlueId>("cyanotype");

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const t = typeDirections.find((d) => d.id === q.get("type"));
    const b = blueDirections.find((d) => d.id === q.get("blue"));
    if (t) setTypeId(t.id);
    if (b) setBlueId(b.id);
  }, []);

  useEffect(() => {
    history.replaceState(null, "", `?type=${typeId}&blue=${blueId}`);
  }, [typeId, blueId]);

  const type = typeDirections.find((d) => d.id === typeId)!;
  const blue = blueDirections.find((d) => d.id === blueId)!;
  const style = {
    "--sans": type.sans,
    "--plex": type.label,
    "--label-track": type.track,
    "--label-stretch": "stretch" in type ? type.stretch : "100%",
    "--label-size": "size" in type ? type.size : "11px",
    "--label-weight": "weight" in type ? type.weight : "400",
    "--accent": blue.accent,
    "--accent-bright": blue.bright,
    "--n-h": blue.hue,
    "--n-c": 0.006,
  } as CSSProperties;

  return (
    <main className="ix-page" style={style}>
      <div className="ix-picker">
        <div className="ix-pick" role="radiogroup" aria-label="Type">
          <span className="ix-pick-label">Type</span>
          {typeDirections.map((d) => (
            <button key={d.id} type="button" role="radio" aria-checked={d.id === typeId} onClick={() => setTypeId(d.id)}>
              {d.name}
            </button>
          ))}
          <span className="ix-pick-note">{type.note}</span>
        </div>
        <div className="ix-pick" role="radiogroup" aria-label="Blue">
          <span className="ix-pick-label">Blue</span>
          {blueDirections.map((d) => (
            <button key={d.id} type="button" role="radio" aria-checked={d.id === blueId} onClick={() => setBlueId(d.id)}>
              <span className="ix-swatch" style={{ background: d.accent }} />
              {d.name}
            </button>
          ))}
          <span className="ix-pick-note">{blue.note}</span>
        </div>
      </div>
      <header className="ix-mast">
        <h1>Interaction lab</h1>
        <p>
          Fifty pieces grown from the studies you rated 4: Detent Knob, Gauge, ASCII Index, Module Field and Iso Stack.
          Pick a type and a blue above, touch each piece, rate it.
        </p>
      </header>
      <div className="ix-grid" key={`${typeId}-${blueId}`}>
        {interactions.map(({ n, Component }) => (
          <Component key={n} />
        ))}
      </div>
    </main>
  );
}
