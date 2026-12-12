"use client";

import { useEffect, useRef, useState } from "react";
import Section from "./Section";

const ROWS = [
  { name: "display", className: "sink-t-display", text: "Software that feels made by hand" },
  { name: "title", className: "sink-t-title", text: "Notifications and the weekly digest" },
  { name: "lead", className: "sink-t-lead", text: "A system is a set of decisions you only make once." },
  {
    name: "body",
    className: "sink-t-body",
    text: "Body text carries the reading. It wraps across lines, so line height shows here, and numbers sit in columns: 1,204 · 38.5% · 07:42.",
  },
  { name: "label", className: "sink-t-label", text: "Field label · 12 Dec 2026" },
];

function Row({ name, className, text, version }: (typeof ROWS)[number] & { version: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [spec, setSpec] = useState("");
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    document.fonts.ready.then(() => {
      const cs = getComputedStyle(el);
      const family = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
      const loaded = document.fonts.check(`${cs.fontWeight} ${cs.fontSize} "${family}"`);
      setSpec(`${family}${loaded ? "" : " (fallback)"} · ${cs.fontSize} · ${cs.fontWeight} · ${cs.lineHeight}`);
    });
  }, [version]);
  return (
    <div className="sink-type-row">
      <span className="sink-cell-name">
        {name} · {spec}
      </span>
      <p ref={ref} className={className}>
        {text}
      </p>
    </div>
  );
}

export default function TypeSection({ version }: { version: string }) {
  return (
    <Section n="02" title="Type" note="Five sizes from the density axis, three faces from the type axis.">
      <div className="sink-type">
        {ROWS.map((r) => (
          <Row key={r.name} {...r} version={version} />
        ))}
      </div>
    </Section>
  );
}
