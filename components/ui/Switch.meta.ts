import type { ComponentMeta } from "./meta";

export const switchMeta = {
  component: "Switch",
  whenNotToUse: [
    { when: "The change only applies after a Save button", why: "A switch reads as instant; waiting for Save makes it lie.", instead: "<Segmented> inside the form" },
    { when: "More than two states", why: "A switch has exactly on and off.", instead: "<Segmented>" },
  ],
  limits: { maxLabelChars: 40 },
  aliases: ["toggle", "checkbox"],
  replaces: [],
  example: '<Switch label="Weekly digest" checked={on} onChange={setOn} />',
} satisfies ComponentMeta;
