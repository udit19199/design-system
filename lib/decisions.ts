export type Tokens = {
  page: string;
  raised: string;
  sunken: string;
  c1: string;
  c2: string;
  c3: string;
  c4: string;
  line: string;
  accent: string;
  accentStrong: string;
  danger: string;
  display: string;
  text: string;
  label: string;
  radius: string;
  depth: "flat" | "tactile" | "soft";
  press: "detent" | "ease" | "none";
  size: number;
  accentRole: "fill" | "signal";
};

export const base: Tokens = {
  page: "#111110",
  raised: "#191918",
  sunken: "#0b0b0a",
  c1: "#f4f3f1",
  c2: "#d6d5d1",
  c3: "#a9a69f",
  c4: "#8f8c85",
  line: "#363531",
  accent: "#5b8ff5",
  accentStrong: "#8fb3ff",
  danger: "#e8a23a",
  display: "var(--font-instrument)",
  text: "var(--font-inter)",
  label: "var(--font-plex)",
  radius: "2px",
  depth: "tactile",
  press: "detent",
  size: 14,
  accentRole: "fill",
};

export type Option = { name: string; note: string; set: Partial<Tokens> };
export type Decision = { n: number; id: string; name: string; question: string; options: Option[] };

export const decisions: Decision[] = [
  {
    n: 1,
    id: "surfaces",
    name: "Surfaces",
    question: "How far apart the page, cards and inputs sit.",
    options: [
      { name: "Lab", note: "Page #111110, card #191918, input #0B0B0A. Small warm steps.", set: {} },
      { name: "Deep", note: "Darker page, lighter cards: panels lift clearly.", set: { page: "#0b0b0a", raised: "#1d1d1b", sunken: "#050504" } },
      { name: "Flat", note: "One tone; only hairlines separate things.", set: { page: "#131312", raised: "#131312", sunken: "#131312" } },
    ],
  },
  {
    n: 2,
    id: "text",
    name: "Text ramp",
    question: "How many text greys, and how far apart.",
    options: [
      { name: "Four steps", note: "Heading, body, caption, label. All above 5.6:1.", set: {} },
      { name: "Three steps", note: "Body and heading share one white; fewer choices.", set: { c2: "#f4f3f1", c3: "#a9a69f", c4: "#a9a69f" } },
      { name: "High contrast", note: "Brighter captions and labels, closer to the body.", set: { c2: "#e4e3df", c3: "#c2bfb8", c4: "#a9a69f" } },
    ],
  },
  {
    n: 3,
    id: "accent",
    name: "Accent",
    question: "How the blue shows up.",
    options: [
      { name: "Filled", note: "Primary button filled #5B8FF5.", set: {} },
      { name: "Signal only", note: "Buttons stay neutral; blue only marks state: dot, focus, active.", set: { accentRole: "signal" } },
      { name: "Bright", note: "Lighter blue #8FB3FF as the fill.", set: { accent: "#8fb3ff", accentStrong: "#b5ceff" } },
    ],
  },
  {
    n: 4,
    id: "danger",
    name: "Error",
    question: "What an error or a destructive action looks like.",
    options: [
      { name: "Amber", note: "#E8A23A. Warm, sits with the neutrals.", set: {} },
      { name: "Red", note: "#E5534B. The convention.", set: { danger: "#e5534b" } },
      { name: "No colour", note: "Main text plus a mark; the blue stays the only colour.", set: { danger: "#f4f3f1" } },
    ],
  },
  {
    n: 5,
    id: "type",
    name: "Type",
    question: "Which faces do headings, body and labels.",
    options: [
      { name: "Serif / Inter / Plex", note: "Instrument Serif headings, Inter body, Plex Mono labels.", set: {} },
      { name: "Inter / Plex", note: "No serif; Inter headings and body, mono labels.", set: { display: "var(--font-inter)" } },
      { name: "Mono first", note: "Plex Mono for body and labels, serif only for headings.", set: { text: "var(--font-plex)" } },
    ],
  },
  {
    n: 6,
    id: "radius",
    name: "Corners",
    question: "How round the corners are.",
    options: [
      { name: "Square", note: "0px. Printed, technical.", set: { radius: "0px" } },
      { name: "Eased", note: "2px, as in the lab.", set: {} },
      { name: "Soft", note: "6px.", set: { radius: "6px" } },
    ],
  },
  {
    n: 7,
    id: "depth",
    name: "Depth",
    question: "How cards and buttons show they sit above the page.",
    options: [
      { name: "Hairline", note: "Flat; a 1px line only.", set: { depth: "flat" } },
      { name: "Tactile", note: "Bevel, 2px wall, recessed inputs, as in the lab.", set: {} },
      { name: "Soft shadow", note: "A blurred drop shadow, no bevel.", set: { depth: "soft" } },
    ],
  },
  {
    n: 8,
    id: "motion",
    name: "Press",
    question: "What a button does under your finger. Press each one.",
    options: [
      { name: "Detent", note: "Drops 2px into its wall in 70ms.", set: {} },
      { name: "Ease", note: "Scales to 0.97 over 180ms.", set: { press: "ease" } },
      { name: "None", note: "Colour change only.", set: { press: "none" } },
    ],
  },
  {
    n: 9,
    id: "density",
    name: "Density",
    question: "Base text size and spacing.",
    options: [
      { name: "Compact", note: "13px body, tight rows.", set: { size: 13 } },
      { name: "Regular", note: "14px body.", set: {} },
      { name: "Roomy", note: "16px body, more air.", set: { size: 16 } },
    ],
  },
];

export const decisionKey = (d: Decision, option: number) => `system-${d.id}-o${option}`;

export const candidates = [
  { id: "key", name: "Key button", from: "Rating segments, tactile.css", note: "The beveled key with a collapsing wall." },
  { id: "panel", name: "Panel", from: ".tile / .variant", note: "Raised card with a header rule." },
  { id: "well", name: "Well", from: ".stage", note: "Recessed display window." },
  { id: "kicker", name: "Kicker", from: ".study-kicker", note: "Mono uppercase label with an accent square." },
  { id: "segments", name: "Segment rating", from: "components/Rating.tsx", note: "1-5 control." },
  { id: "navcard", name: "Nav card", from: ".study-nav-link", note: "Prev/next link with a serif title." },
];