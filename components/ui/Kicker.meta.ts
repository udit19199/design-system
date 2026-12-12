import type { ComponentMeta } from "./meta";

export const kickerMeta = {
  component: "Kicker",
  whenNotToUse: [
    { when: "A status or category on an item", why: "The kicker's dot is the accent; repeated on items it stops being rare.", instead: "<Tag>" },
  ],
  limits: { maxLabelChars: 28 },
  aliases: ["eyebrow", "overline", "section label"],
  replaces: [],
  example: "<Kicker>Selected work</Kicker>",
} satisfies ComponentMeta;
