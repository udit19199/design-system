import type { ComponentMeta } from "./meta";

export const segmentedMeta = {
  component: "Segmented",
  whenNotToUse: [
    { when: "More than five options, or more than three with labels over 6 characters", why: "Segments share one row and stop fitting at phone width.", instead: "a list of options in a <Panel>" },
    { when: "Starting an action", why: "Segments show a current value; pressing one should not do anything else.", instead: "<Button>" },
  ],
  limits: { maxLabelChars: 12 },
  aliases: ["tabs", "toggle group", "radio group"],
  replaces: [],
  example: '<Segmented label="Range" options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }]} value={range} onChange={setRange} />',
} satisfies ComponentMeta;
