import type { ComponentMeta } from "./meta";

export const panelMeta = {
  component: "Panel",
  whenNotToUse: [
    { when: "Inside another Panel", why: "Two raised surfaces stacked read as clutter and break the corner rhythm.", instead: "a divided list or a heading inside the one Panel" },
    { when: "Wrapping a whole page", why: "If everything is raised, nothing is.", instead: "the page surface with headings" },
  ],
  limits: { maxLabelChars: 48 },
  aliases: ["card", "section", "box"],
  replaces: [],
  example: '<Panel kicker="Settings" title="Notifications">…</Panel>',
} satisfies ComponentMeta;
