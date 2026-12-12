import Rating from "@/components/Rating";
import Specimen from "@/components/Specimen";
import { base, candidates, decisionKey, decisions } from "@/lib/decisions";
import { pad } from "@/lib/studies";

export default function SystemPage() {
  return (
    <main className="page">
      <header className="mast">
        <h1>Decide the system</h1>
        <p className="lede">
          Nine decisions, three options each. Every option changes one thing and keeps the rest as the lab has it.
          Rate each one 1 to 5; the highest rating in each row becomes the token in DESIGN.md.
        </p>
      </header>

      {decisions.map((d) => (
        <section className="decision" key={d.id}>
          <header className="decision-head">
            <span className="tile-num">{pad(d.n)}</span>
            <h2 className="decision-name">{d.name}</h2>
            <p className="decision-q">{d.question}</p>
          </header>
          <div className="variant-grid">
            {d.options.map((o, i) => (
              <section className="variant" key={o.name}>
                <header className="variant-head">
                  <span className="variant-num">{String.fromCharCode(65 + i)}</span>
                  <span className="variant-name">{o.name}</span>
                  <Rating storageKey={decisionKey(d, i + 1)} label={`${d.name} ${o.name}`} />
                </header>
                <Specimen t={{ ...base, ...o.set }} />
                <p className="option-note">{o.note}</p>
              </section>
            ))}
          </div>
        </section>
      ))}

      <section className="decision">
        <header className="decision-head">
          <span className="tile-num">10</span>
          <h2 className="decision-name">Components</h2>
          <p className="decision-q">
            Pieces the lab already uses that could become reusable components. Rate the ones you want carried into
            your projects; 1 means leave it in the lab.
          </p>
        </header>
        <div className="variant-grid">
          {candidates.map((c) => (
            <section className="variant" key={c.id}>
              <header className="variant-head">
                <span className="variant-name">{c.name}</span>
                <Rating storageKey={`system-component-${c.id}`} label={c.name} />
              </header>
              <div className={`cand cand-${c.id}`}>
                {c.id === "key" && (
                  <div className="cand-keys">
                    <span className="rate-seg on" />
                    <span className="rate-seg on" />
                    <span className="rate-seg" />
                  </div>
                )}
                {c.id === "panel" && (
                  <div className="tile cand-panel">
                    <div className="tile-head">
                      <span className="tile-num">04</span>
                      <span className="tile-name">Panel title</span>
                      <span className="tile-tag">Tag</span>
                    </div>
                    <div className="cand-lines" />
                  </div>
                )}
                {c.id === "well" && <div className="stage cand-well">Well</div>}
                {c.id === "kicker" && (
                  <div className="study-kicker">
                    <span className="eyebrow-dot" />
                    Hardware / Control
                  </div>
                )}
                {c.id === "segments" && <Rating storageKey="system-demo-segments" label="Demo" />}
                {c.id === "navcard" && (
                  <span className="study-nav-link cand-nav">
                    <span>Next / 05</span>
                    <strong>Dot Matrix</strong>
                  </span>
                )}
              </div>
              <p className="option-note">
                {c.note} From {c.from}.
              </p>
            </section>
          ))}
        </div>
      </section>
    </main>
  );
}