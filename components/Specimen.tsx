import type { CSSProperties } from "react";
import type { Tokens } from "@/lib/decisions";

export default function Specimen({ t }: { t: Tokens }) {
  const style = {
    "--x-page": t.page,
    "--x-raised": t.raised,
    "--x-sunken": t.sunken,
    "--x-c1": t.c1,
    "--x-c2": t.c2,
    "--x-c3": t.c3,
    "--x-c4": t.c4,
    "--x-line": t.line,
    "--x-accent": t.accent,
    "--x-accent-strong": t.accentStrong,
    "--x-danger": t.danger,
    "--x-display": t.display,
    "--x-text": t.text,
    "--x-label": t.label,
    "--x-radius": t.radius,
    "--x-size": t.size + "px",
  } as CSSProperties;

  return (
    <div
      className={`spec depth-${t.depth} press-${t.press} accent-${t.accentRole}`}
      style={style}
    >
      <div className="spec-card">
        <div className="spec-kicker">
          <span className="spec-dot" />
          Notifications
        </div>
        <h3 className="spec-title">Weekly digest</h3>
        <p className="spec-body">
          A summary of what changed in your projects, sent every Monday morning.
        </p>
        <label className="spec-field">
          <span className="spec-label">Send to</span>
          <input className="spec-input" defaultValue="hello@" aria-invalid="true" />
          <span className="spec-error">
            <span className="spec-mark" aria-hidden="true">!</span>
            Enter a full email address
          </span>
        </label>
        <div className="spec-meta">Last sent 08 Dec · 14:02</div>
        <div className="spec-actions">
          <button type="button" className="spec-btn is-primary">
            Save
          </button>
          <button type="button" className="spec-btn">
            Cancel
          </button>
          <button type="button" className="spec-btn is-danger">
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}