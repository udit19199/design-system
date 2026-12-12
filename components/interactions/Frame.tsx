"use client";

import type { ReactNode } from "react";
import Rating from "@/components/Rating";

type Props = {
  n: number;
  name: string;
  hint: string;
  formula: string;
  readout: ReactNode;
  children: ReactNode;
};

export default function Frame({ n, name, hint, formula, readout, children }: Props) {
  return (
    <section className="ix">
      <header className="ix-head">
        <span className="ix-title">
          <span className="ix-n">{String(n).padStart(2, "0")}</span> [ {name.toUpperCase()} ]
        </span>
        <span className="ix-hint">{hint}</span>
      </header>
      <div className="ix-stage">{children}</div>
      <footer className="ix-foot">
        <span className="ix-formula">{formula}</span>
        <span className="ix-readout">{readout}</span>
        <Rating storageKey={`ix-${String(n).padStart(2, "0")}`} label={name} />
      </footer>
    </section>
  );
}
