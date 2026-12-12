import type { ComponentMeta } from "./meta";

export const textLinkMeta = {
  component: "TextLink",
  whenNotToUse: [
    { when: "Doing something on this page: saving, opening, deleting", why: "A link promises a new place; an action that stays here is a button.", instead: "<Button>" },
  ],
  limits: { maxLabelChars: 60 },
  aliases: ["link", "anchor"],
  replaces: ["a"],
  example: '<TextLink href="https://github.com/udit19199">GitHub</TextLink>',
} satisfies ComponentMeta;
