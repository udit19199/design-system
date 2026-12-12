"use client";

import { useState, type ReactNode } from "react";
import { Button, Field, Kicker, Panel, Segmented, Switch, Tag, TextLink } from "@/components/ui";
import Section from "./Section";

function Cell({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="sink-cell">
      <span className="sink-cell-name">{name}</span>
      <div className="sink-cell-body">{children}</div>
    </div>
  );
}

export default function Components() {
  const [on, setOn] = useState(true);
  const [off, setOff] = useState(false);
  const [view, setView] = useState("week");
  const [range, setRange] = useState("30d");
  const [saving, setSaving] = useState(false);

  const save = () => {
    setSaving(true);
    setTimeout(() => setSaving(false), 1600);
  };

  return (
    <Section n="04" title="Components" note="Each one in the states where it has something to hide. Everything works: press, type, tab.">
      <div className="sink-grid">
        <Cell name="Button · variants">
          <div className="sink-row">
            <Button variant="primary">Save changes</Button>
            <Button>Cancel</Button>
            <Button variant="ghost">Skip</Button>
            <Button variant="danger">Delete project</Button>
          </div>
        </Cell>
        <Cell name="Button · loading next to idle, disabled, longest label (24)">
          <div className="sink-row">
            <Button loading={saving} onClick={save}>
              Publish
            </Button>
            <Button disabled>Publish</Button>
            <Button size="sm">Send this week's digest</Button>
          </div>
        </Cell>
        <Cell name="TextLink · internal, external, longest">
          <p className="sink-prose">
            Read the <TextLink href="/system">system decisions</TextLink>, the source on{" "}
            <TextLink href="https://github.com">GitHub</TextLink>, or{" "}
            <TextLink href="/studies">every one of the twenty visual studies in the lab</TextLink>.
          </p>
        </Cell>
        <Cell name="Field · hint, error, disabled">
          <div className="sink-stack">
            <Field label="Email" type="email" placeholder="you@example.com" hint="Used only for the digest." />
            <Field label="Website" defaultValue="uditagarwal" error="Enter a full address, like https://site.com" />
            <Field label="Workspace ID" defaultValue="ws_8f2a91" disabled />
          </div>
        </Cell>
        <Cell name="Field · next to a button">
          <div className="sink-inline">
            <Field label="Invite by email" placeholder="name@company.com" style={{ flex: "1" }} />
            <Button>Invite</Button>
          </div>
        </Cell>
        <Cell name="Switch · on, off, disabled, longest">
          <div className="sink-stack">
            <Switch label="Weekly digest" checked={on} onChange={setOn} />
            <Switch label="Mentions" description="When someone tags you in a note." checked={off} onChange={setOff} />
            <Switch label="Billing emails" checked disabled onChange={() => {}} />
            <Switch label="Notify me about replies in long threads" checked={on} onChange={setOn} />
          </div>
        </Cell>
        <Cell name="Segmented · two with longest (12), five">
          <div className="sink-stack">
            <Segmented label="View" options={[{ value: "week", label: "Week" }, { value: "quarter", label: "This quarter" }]} value={view} onChange={setView} />
            <Segmented
              label="Range"
              options={[
                { value: "24h", label: "24h" },
                { value: "7d", label: "7d" },
                { value: "30d", label: "30d" },
                { value: "90d", label: "90d" },
                { value: "all", label: "All" },
              ]}
              value={range}
              onChange={setRange}
            />
          </div>
        </Cell>
        <Cell name="Kicker and Tag · neutral, accent, longest (20)">
          <div className="sink-stack">
            <Kicker>Selected work</Kicker>
            <div className="sink-row">
              <Tag>Next.js</Tag>
              <Tag tone="accent">New</Tag>
              <Tag>Agent infrastructure</Tag>
            </div>
          </div>
        </Cell>
        <Cell name="Panel · with aside, longest title (48)">
          <Panel kicker="Project" title="Notifications for every project you work on now" aside={<Tag>Draft</Tag>}>
            <p className="sink-prose">Panels hold one job each. Nothing inside is raised again.</p>
          </Panel>
        </Cell>
      </div>
    </Section>
  );
}
