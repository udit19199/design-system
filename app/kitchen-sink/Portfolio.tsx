import { Kicker, Tag, TextLink } from "@/components/ui";
import Section from "./Section";

const WORK = [
  { name: "Operate", what: "A self-hosted platform that investigates production incidents.", tags: ["Agents", "Postgres"], year: "2026" },
  { name: "RecRAG", what: "Research with Hewlett Packard Enterprise.", tags: ["Research"], year: "2026" },
  { name: "Style Lab", what: "This design system: tokens, components and twenty visual studies.", tags: ["Design", "Next.js"], year: "2026" },
];

export default function Portfolio() {
  return (
    <Section n="05" title="Together: portfolio" note="The home page, built only from the system.">
      <div className="sink-screen" data-ds-enter>
        <Kicker>Udit Agarwal</Kicker>
        <h2 className="sink-hero">Software engineer. Doing research with HPE.</h2>
        <p className="sink-hero-lede">Previously at Better.</p>
        <div className="sink-row">
          <TextLink href="https://uditagarwal.me">uditagarwal.me</TextLink>
          <TextLink href="https://github.com/udit19199">GitHub</TextLink>
        </div>
        <ol className="sink-work">
          {WORK.map((w) => (
            <li key={w.name} className="sink-work-row">
              <span className="sink-work-year">{w.year}</span>
              <div className="sink-work-main">
                <span className="sink-work-name">{w.name}</span>
                <span className="sink-work-what">{w.what}</span>
              </div>
              <div className="sink-row">
                {w.tags.map((t) => (
                  <Tag key={t}>{t}</Tag>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
