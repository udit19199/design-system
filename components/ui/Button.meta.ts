import type { ComponentMeta } from "./meta";

export const buttonMeta = {
  component: "Button",
  whenNotToUse: [
    { when: "Going to another page or site", why: "A button announces an action; navigation must be a link so it can open in a new tab.", instead: "<TextLink>" },
    { when: "Choosing one of a few views or values", why: "A row of buttons does not show which one is current.", instead: "<Segmented>" },
    { when: "Turning a setting on or off", why: "A button does not show the current state.", instead: "<Switch>" },
  ],
  limits: { maxLabelChars: 24, maxPerView: { prop: "variant", value: "primary", max: 1 } },
  aliases: ["CTA", "action", "submit"],
  replaces: ["button"],
  example: '<Button variant="primary">Save changes</Button>',
} satisfies ComponentMeta;
