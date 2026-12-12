"use client";

import { useEffect, useState } from "react";
import Rating from "@/components/Rating";

const palettes = [
  { id: "warm", name: "Warm", h: 95, c: 0.002, note: "As the lab was: barely warm." },
  { id: "neutral", name: "Neutral", h: 0, c: 0, note: "Pure grey, no cast." },
  { id: "cool", name: "Cool", h: 262.5, c: 0.006, note: "A trace of the accent's own blue." },
  { id: "ink", name: "Ink", h: 262.5, c: 0.014, note: "Blue-black, clearly tinted toward the accent." },
];

const storeKey = "system-palette";

export default function PaletteBar() {
  const [active, setActive] = useState("warm");

  useEffect(() => {
    setActive(localStorage.getItem(storeKey) ?? "warm");
  }, []);

  useEffect(() => {
    const p = palettes.find((x) => x.id === active) ?? palettes[0];
    const root = document.documentElement.style;
    root.setProperty("--n-h", String(p.h));
    root.setProperty("--n-c", String(p.c));
    localStorage.setItem(storeKey, p.id);
  }, [active]);

  const current = palettes.find((x) => x.id === active) ?? palettes[0];

  return (
    <div className="palette-bar">
      <span className="palette-label">Greys</span>
      <div className="palette-opts" role="radiogroup" aria-label="Grey palette">
        {palettes.map((p) => (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={p.id === active}
            className="palette-opt"
            onClick={() => setActive(p.id)}
          >
            <span
              className="palette-chip"
              style={{ background: `oklch(0.3 ${p.c * 2} ${p.h})` }}
            />
            {p.name}
          </button>
        ))}
      </div>
      <span className="palette-note">{current.note}</span>
      <Rating storageKey={`${storeKey}-${current.id}`} label={`${current.name} greys`} />
    </div>
  );
}