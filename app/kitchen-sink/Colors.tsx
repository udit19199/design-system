"use client";

import { useEffect, useRef, useState } from "react";
import { SURFACES, TEXT_ROLES } from "@/lib/ds";
import Section from "./Section";
import { ratio } from "./measure";

const SAMPLE: Record<string, string> = {
  "content-primary": "Weekly digest",
  "content-secondary": "A summary of what changed in your projects.",
  "content-tertiary": "Last sent 08 Dec, 14:02",
  accent: "Open the changelog",
  danger: "Enter a full email address",
};

function Surface({ surface, version }: { surface: string; version: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ratios, setRatios] = useState<Record<string, number | null>>({});

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const next: Record<string, number | null> = {};
    box.querySelectorAll<HTMLElement>("[data-role]").forEach((el) => {
      next[el.dataset.role!] = ratio(el, box);
    });
    setRatios(next);
  }, [version]);

  return (
    <div ref={ref} className="sink-surface" style={{ background: `var(--${surface})` }}>
      <span className="sink-cell-name">{surface}</span>
      {TEXT_ROLES.map((role) => {
        const r = ratios[role];
        return (
          <div className="sink-swatch-row" key={role}>
            <span data-role={role} style={{ color: `var(--${role})` }}>
              {SAMPLE[role]}
            </span>
            <span className="sink-ratio" data-low={r !== null && r !== undefined && r < 4.5 ? "" : undefined}>
              {role} · {r ? r.toFixed(2) : "–"}
            </span>
          </div>
        );
      })}
      <div className="sink-borders">
        <span style={{ borderColor: "var(--border-default)" }}>border-default</span>
        <span style={{ borderColor: "var(--border-strong)" }}>border-strong</span>
      </div>
    </div>
  );
}

function Fill({ version }: { version: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [r, setR] = useState<number | null>(null);
  useEffect(() => {
    if (ref.current) setR(ratio(ref.current, ref.current));
  }, [version]);
  return (
    <div ref={ref} className="sink-fill">
      <span>content-on-accent on accent</span>
      <span>{r ? r.toFixed(2) : "–"}</span>
    </div>
  );
}

export default function Colors({ version }: { version: string }) {
  return (
    <Section n="01" title="Color, by job" note="Each text role on each surface, with contrast measured from the page. Below 4.5 is marked.">
      <div className="sink-surfaces">
        {SURFACES.map((s) => (
          <Surface key={s} surface={s} version={version} />
        ))}
      </div>
      <Fill version={version} />
    </Section>
  );
}
