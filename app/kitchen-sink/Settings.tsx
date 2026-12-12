"use client";

import { useState } from "react";
import { Button, Field, Panel, Segmented, Switch } from "@/components/ui";
import Section from "./Section";

const FREQ = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "never", label: "Never" },
] as const;

export default function Settings() {
  const [digest, setDigest] = useState(true);
  const [mentions, setMentions] = useState(false);
  const [freq, setFreq] = useState<(typeof FREQ)[number]["value"]>("weekly");
  const [email, setEmail] = useState("hello@");
  const invalid = !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);

  return (
    <Section n="06" title="Together: app" note="A settings screen, the same prompt the drift test uses.">
      <div className="sink-screen sink-screen-narrow">
        <Panel kicker="Settings" title="Notifications">
          <div className="sink-stack">
            <Switch label="Weekly digest" description="A summary of what changed, every Monday." checked={digest} onChange={setDigest} />
            <Switch label="Mentions" description="When someone tags you in a note." checked={mentions} onChange={setMentions} />
            <Segmented label="Frequency" showLabel options={FREQ} value={freq} onChange={setFreq} />
            <Field label="Send to" type="email" value={email} onChange={setEmail} error={invalid ? "Enter a full email address" : undefined} />
            <div className="sink-actions">
              <Button variant="ghost">Cancel</Button>
              <Button variant="primary" disabled={invalid}>
                Save changes
              </Button>
            </div>
          </div>
        </Panel>
      </div>
    </Section>
  );
}
