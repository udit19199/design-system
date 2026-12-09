"use client";

import { useState } from "react";
import Rating from "@/components/Rating";

const faces = [
  {
    id: 0,
    name: "Inter",
    family: "var(--font-inter)",
    style: "normal" as const,
    source: "AI for UI",
    role: "Text",
    note: "The workhorse sans.",
  },
  {
    id: 1,
    name: "Instrument Serif",
    family: "var(--font-instrument)",
    style: "normal" as const,
    source: "uditagarwal.me",
    role: "Display",
    note: "High-contrast display serif.",
  },
  {
    id: 2,
    name: "Instrument Serif Italic",
    family: "var(--font-instrument)",
    style: "italic" as const,
    source: "uditagarwal.me",
    role: "Display",
    note: "The same serif, slanted.",
  },
  {
    id: 3,
    name: "IBM Plex Mono",
    family: "var(--font-plex)",
    style: "normal" as const,
    source: "uditagarwal.me",
    role: "Mono",
    note: "Technical labels and code.",
  },
  {
    id: 4,
    name: "Newsreader Italic",
    family: "var(--font-newsreader)",
    style: "italic" as const,
    source: "Tiempos stand-in",
    role: "Lesson",
    note: "AI for UI's inline voice.",
  },
];

const face = (id: number) => faces[id];
const faceStyle = (id: number) => ({
  fontFamily: face(id).family,
  fontStyle: face(id).style,
});
const pairLabel = (a: number, b: number) => `${face(a).name} → ${face(b).name}`;

const pairs = faces.flatMap((a) =>
  faces.map((b) => ({
    a: a.id,
    b: b.id,
    key: `T${String(a.id * 5 + b.id + 1).padStart(2, "0")}`,
  })),
);

const roles = ["Display", "Text", "Mono"] as const;

export default function TypeLab() {
  const [unique, setUnique] = useState(false);
  const [stack, setStack] = useState([1, 0, 3]);
  const shown = pairs.filter((p) => !unique || p.a <= p.b);
  const shownCount = shown.length;
  const stackIndex = stack[0] * 25 + stack[1] * 5 + stack[2];

  const setRole = (role: number, value: number) => {
    setStack((prev) => prev.map((v, i) => (i === role ? value : v)));
  };
  const step = (delta: number) => {
    const next = (stackIndex + delta + 125) % 125;
    setStack([Math.floor(next / 25), Math.floor((next % 25) / 5), next % 5]);
  };

  return (
    <main className="page type-page">
      <header className="type-head">
        <div className="eyebrow">
          <span className="eyebrow-dot" />
          Type <span className="sep">/</span> Permutations{" "}
          <span className="sep">/</span> 05 faces
        </div>
        <h1 className="type-title">
          Every pairing, <em>one table.</em>
        </h1>
        <p className="lede">
          Five faces from three places: Inter and an inline serif voice from AI
          for UI, Instrument Serif and IBM Plex Mono from your portfolio, and
          one stand-in for Tiempos Text Italic. Headline in the first face,
          paragraph in the second. 25 ordered pairs, 15 unique combinations, 125
          three-role stacks.
        </p>
      </header>

      <section className="roster" aria-label="Font roster">
        {faces.map((f, i) => (
          <article className="face-card" key={f.name}>
            <div className="face-top">
              <span>{String(i + 1).padStart(2, "0")}</span>
              <span>{f.role}</span>
            </div>
            <div
              className="face-sample"
              style={{ fontFamily: f.family, fontStyle: f.style }}
            >
              Aa
            </div>
            <div
              className="face-name"
              style={{ fontFamily: f.family, fontStyle: f.style }}
            >
              {f.name}
            </div>
            <div className="face-meta">
              <span>{f.source}</span>
              <span>Gg 0123</span>
            </div>
            <p className="face-note">{f.note}</p>
          </article>
        ))}
      </section>

      <section className="type-section">
        <div className="type-bar">
          <h2>Pairs</h2>
          <span className="type-count">
            {shownCount} / {pairs.length}
          </span>
          <button
            className="copy-btn type-toggle"
            type="button"
            aria-pressed={unique}
            onClick={() => setUnique((v) => !v)}
          >
            {unique ? "Showing combinations" : "Show combinations only"}
          </button>
        </div>
        <div className="pair-grid">
          {shown.map((p) => (
            <article className="pair" key={p.key} data-a={p.a} data-b={p.b}>
              <header className="pair-head">
                <span className="pair-num">{p.key}</span>
                <span className="pair-name">
                  {face(p.a).name} <i>→</i> {face(p.b).name}
                </span>
                <Rating
                  storageKey={`type-${p.key}`}
                  label={`Type pair ${p.key}`}
                />
              </header>
              <div className="pair-stage">
                <h3 className="pair-h" style={faceStyle(p.a)}>
                  Quiet type, loud system.
                </h3>
                <p className="pair-p" style={faceStyle(p.b)}>
                  One sentence in every tile, so only the voices change. A
                  typeface is a decision about how the page should sound.
                </p>
              </div>
              <footer className="pair-foot">
                <span>{face(p.a).role} / headline</span>
                <span>{face(p.b).role} / text</span>
              </footer>
            </article>
          ))}
        </div>
      </section>

      <section className="type-section stack-section">
        <div className="type-bar">
          <h2>Stack</h2>
          <span className="type-count">
            {String(stackIndex + 1).padStart(3, "0")} / 125
          </span>
          <div className="stack-step">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous stack"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next stack"
            >
              →
            </button>
          </div>
        </div>
        <div className="stack-controls">
          {roles.map((role, i) => (
            <label key={role} className="stack-role">
              <span>{role}</span>
              <select
                value={stack[i]}
                onChange={(e) => setRole(i, Number(e.target.value))}
              >
                {faces.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <div className="stack-preview">
          <div className="stack-kicker" style={faceStyle(stack[2])}>
            Stack / Signal 01
          </div>
          <h2 className="stack-h" style={faceStyle(stack[0])}>
            Type carries the system.
          </h2>
          <p className="stack-p" style={faceStyle(stack[1])}>
            Every role can take every face. Change one and the whole page
            changes its voice.
          </p>
          <div className="stack-row">
            <code style={faceStyle(stack[2])}>--accent: #5B8FF5;</code>
            <span className="stack-btn" style={faceStyle(stack[1])}>
              Read the spec
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}
