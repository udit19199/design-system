"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Rating from "@/components/Rating";
import { applyPalette, paletteKey, palettes } from "@/lib/palettes";

export default function PaletteBar() {
  const [active, setActive] = useState(palettes[1].id);

  useEffect(() => {
    const saved = localStorage.getItem(paletteKey);
    if (saved && palettes.some((p) => p.id === saved)) setActive(saved);
  }, []);

  const current = palettes.find((p) => p.id === active) ?? palettes[1];
  const hidden = ["/kitchen-sink", "/influences"].includes(usePathname());

  useEffect(() => {
    applyPalette(current);
    localStorage.setItem(paletteKey, current.id);
  }, [current]);

  if (hidden) return null;

  return (
    <div className="palette-bar">
      <span className="palette-label">Palette</span>
      <div className="palette-opts" role="radiogroup" aria-label="Dark palette">
        {palettes.map((p) => (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={p.id === active}
            className="palette-opt"
            onClick={() => setActive(p.id)}
          >
            <span className="palette-chip" style={{ background: p.accent }} />
            {p.name}
          </button>
        ))}
      </div>
      <span className="palette-note">
        {current.note} <span className="palette-checks">{current.checks}</span>
      </span>
      <Rating storageKey={`${paletteKey}-${current.id}`} label={`${current.name} palette`} />
    </div>
  );
}