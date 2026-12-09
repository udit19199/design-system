"use client";

import Link from "next/link";
import Rating from "@/components/Rating";
import { studyComponents } from "@/components/studies";
import { pad, ratingKey, studies, type Study } from "@/lib/studies";

const variantNames = ["As built", "Reframed", "Pushed"];

export default function StudyView({ study }: { study: Study }) {
  const Stage = studyComponents[study.slug];
  const prev = studies[(study.n + 18) % studies.length];
  const next = studies[study.n % studies.length];

  return (
    <main className="page study-page">
      <div className="crumb">
        <Link href="/">Index</Link>
        <span>/</span>
        <span>Study {pad(study.n)}</span>
      </div>
      <header className="study-head">
        <div className="study-kicker">
          <span className="eyebrow-dot" />
          {study.tag}
        </div>
        <h1 className="study-title">{study.name}</h1>
        <p className="study-about">{study.about}</p>
        <div className="study-sub">
          <span>{study.borrows}</span>
          <span>{study.pushes}</span>
        </div>
      </header>
      <div className="variant-grid">
        {[1, 2, 3].map((v) => (
          <section className="variant" key={v}>
            <header className="variant-head">
              <span className="variant-num">V{v}</span>
              <span className="variant-name">{variantNames[v - 1]}</span>
              <Rating
                storageKey={ratingKey(study, v)}
                label={`Study ${pad(study.n)} version ${v}`}
              />
            </header>
            <Stage variant={v} />
            <footer className="variant-foot">
              <span>{study.slug}</span>
              <span>v{v} / 03</span>
            </footer>
          </section>
        ))}
      </div>
      <nav className="study-nav">
        <Link href={`/studies/${prev.slug}`} className="study-nav-link">
          <span>Prev / {pad(prev.n)}</span>
          <strong>{prev.name}</strong>
        </Link>
        <Link href={`/studies/${next.slug}`} className="study-nav-link is-next">
          <span>Next / {pad(next.n)}</span>
          <strong>{next.name}</strong>
        </Link>
      </nav>
    </main>
  );
}
