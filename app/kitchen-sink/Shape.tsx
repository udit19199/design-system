import { Field, Panel } from "@/components/ui";
import Section from "./Section";

export default function Shape() {
  return (
    <Section n="03" title="Shape and depth" note="Three radii side by side, then nested the way they nest: a field inside a panel.">
      <div className="sink-shapes">
        {["sm", "md", "lg"].map((r) => (
          <div key={r} className="sink-shape" style={{ borderRadius: `var(--radius-${r})` }}>
            <span className="sink-cell-name">radius-{r}</span>
          </div>
        ))}
        {["raised", "sunken", "overlay"].map((s) => (
          <div key={s} className="sink-shape" style={{ boxShadow: `var(--shadow-${s})` }}>
            <span className="sink-cell-name">shadow-{s}</span>
          </div>
        ))}
      </div>
      <Panel kicker="Nested" title="A field in a panel">
        <Field label="Project name" defaultValue="Style Lab" hint="Shown on the card and in the page title." />
      </Panel>
    </Section>
  );
}
