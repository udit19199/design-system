import type { ComponentMeta } from "./meta";

export const tagMeta = {
  component: "Tag",
  whenNotToUse: [
    { when: "Something you can press", why: "A tag looks inert; people will not try it.", instead: "<Button size=\"sm\" variant=\"ghost\">" },
    { when: "A section title", why: "Tags label items, not regions.", instead: "<Kicker>" },
  ],
  limits: { maxLabelChars: 20, maxPerView: { prop: "tone", value: "accent", max: 1 } },
  aliases: ["badge", "chip", "pill", "label"],
  replaces: [],
  example: "<Tag>Next.js</Tag>",
} satisfies ComponentMeta;
