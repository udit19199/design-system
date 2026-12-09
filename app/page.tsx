"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { studyComponents } from "@/components/studies";
import { pad, ratingKey, studies } from "@/lib/studies";

export default function IndexPage() {
  const [best, setBest] = useState<Record<string, number>>({});

  useEffect(() => {
    const next: Record<string, number> = {};
    for (const study of studies) {
      let bestV = 1;
      let bestScore = 0;
      for (let v = 1; v <= 3; v++) {
        const score = Number(localStorage.getItem(ratingKey(study, v))) || 0;
        if (score > bestScore) {
          bestScore = score;
          bestV = v;
        }
      }
      next[study.slug] = bestV;
    }
    setBest(next);
  }, []);

  return (
    <main className="page">
      <header className="mast">
        <div className="mast-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            Style Lab <span className="sep">/</span> Vol. 01 <span className="sep">/</span> 20 Studies
          </div>
          <h1>
            A lab for a look that’s <em>yours.</em>
          </h1>
          <p className="lede">
            Dark surface, light type, one accent. Structure borrowed from markdown graphs and hardware spec
            sheets, pushed somewhere new. Each card previews your best-rated version; open a study to flip all
            three.
          </p>
        </div>
        <aside className="mast-meta">
          <div className="meta-row">
            <span>Source</span>
            <span>MD graph / Spec-01</span>
          </div>
          <div className="meta-row">
            <span>Accent</span>
            <span className="meta-accent">
              <i /> Signal 01
            </span>
          </div>
          <div className="meta-row">
            <span>Set</span>
            <span>20 studies × 3</span>
          </div>
          <div className="meta-row">
            <span>Type</span>
            <span>05 faces / 25 pairs</span>
          </div>
          <Link href="/type" className="copy-btn type-link">
            Open type lab
          </Link>
        </aside>
      </header>

      <div className="toolbar">
        <span>20 studies / one accent / no copies</span>
        <span className="hint">Preview = your best-rated version</span>
      </div>

      <div className="lab">
        {studies.map((study, i) => {
          const Stage = studyComponents[study.slug];
          return (
            <Link
              key={study.slug}
              href={`/studies/${study.slug}`}
              className="tile study-card"
              style={{ "--i": i } as CSSProperties}
            >
              <header className="tile-head">
                <span className="tile-num">{pad(study.n)}</span>
                <h2 className="tile-name">{study.name}</h2>
                <span className="tile-tag">{study.tag}</span>
                <span className="card-arrow">↗</span>
              </header>
              <div className="card-stage" aria-hidden="true">
                <Stage variant={best[study.slug] ?? 1} />
              </div>
              <footer className="tile-foot">
                <span>{study.borrows}</span>
                <span>{study.pushes}</span>
              </footer>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
