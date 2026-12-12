import type { ComponentMeta } from "./meta";

export const fieldMeta = {
  component: "Field",
  whenNotToUse: [
    { when: "Picking one of up to five known values", why: "Typing a value that could be tapped invites typos.", instead: "<Segmented>" },
    { when: "A yes or no setting", why: "A text box for a boolean hides the two possible answers.", instead: "<Switch>" },
  ],
  limits: { maxLabelChars: 32 },
  aliases: ["input", "text field", "form field"],
  replaces: ["input", "label"],
  example: '<Field label="Email" type="email" hint="Used only for the digest" />',
} satisfies ComponentMeta;
