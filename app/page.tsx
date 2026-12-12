"use client";

import { useEffect, useState } from "react";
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
        <h1>Twenty studies, three versions each</h1>
        <p className="lede">
          Rate every version from 1 to 5. A 1 gets rebuilt, a 4 or 5 stays. Each card shows your highest-rated
          version; open a study to compare all three.
        </p>
      </header>

      <div className="lab">
        {studies.map((study) => {
          const Stage = studyComponents[study.slug];
          return (
            <Link
              key={study.slug}
              href={`/studies/${study.slug}`}
              className="tile study-card"
            >
              <header className="tile-head">
                <span className="tile-num">{pad(study.n)}</span>
                <h2 className="tile-name">{study.name}</h2>
                <span className="tile-tag">{study.tag}</span>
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
