import type { Metadata } from "next";
import { Kicker, Tag, TextLink } from "@/components/ui";
import { influences } from "@/lib/influences";
import "./influences.css";

export const metadata: Metadata = {
  title: "Influences",
  description: "The designers whose public sites shaped this system, and where each idea landed.",
};

export default function InfluencesPage() {
  const used = influences.filter((i) => !i.landed.startsWith("noted")).length;
  return (
    <main className="inf" data-ds data-texture="grid">
      <header className="inf-head" data-ds-enter>
        <Kicker>Influences</Kicker>
        <h1 className="inf-title">Borrowed, never copied</h1>
        <p className="inf-lede">
          {influences.length} designers whose public sites were read for this system on 12 Dec 2026. {used} ideas are in the
          tokens or components; the rest are noted and left out, mostly because they would add a second accent or a light page.
        </p>
      </header>
      <ol className="inf-list">
        {influences.map((i, n) => (
          <li key={i.name} className="inf-row">
            <span className="inf-n">{String(n + 1).padStart(2, "0")}</span>
            <div className="inf-main">
              <TextLink href={i.url}>{i.name}</TextLink>
              <span className="inf-borrowed">{i.borrowed}</span>
            </div>
            <div className="inf-landed">
              {i.landed.split(" · ").map((l) => (
                <Tag key={l}>{l}</Tag>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
}
