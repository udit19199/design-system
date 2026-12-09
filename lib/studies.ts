export type Study = {
  n: number;
  slug: string;
  name: string;
  tag: string;
  borrows: string;
  pushes: string;
};

export const studies: Study[] = [
  {
    n: 1,
    slug: "01-node-map",
    name: "Node Map",
    tag: "Text / Graph",
    borrows: "Borrows file-tree structure",
    pushes: "Pushes type-as-node",
  },
  {
    n: 2,
    slug: "02-datasheet",
    name: "Datasheet",
    tag: "Spec / Table",
    borrows: "Borrows spec-sheet rules",
    pushes: "Pushes color as a row",
  },
  {
    n: 3,
    slug: "03-glyph-anatomy",
    name: "Glyph Anatomy",
    tag: "Type / Anatomy",
    borrows: "Borrows technical annotation",
    pushes: "Pushes serif vs mono",
  },
  {
    n: 4,
    slug: "04-detent-knob",
    name: "Detent Knob",
    tag: "Hardware / Control",
    borrows: "Borrows physical detents",
    pushes: "Pushes live control",
  },
  {
    n: 5,
    slug: "05-dot-matrix",
    name: "Dot Matrix",
    tag: "Display / Signal",
    borrows: "Borrows LCD grid",
    pushes: "Pushes dotted waveform",
  },
  {
    n: 6,
    slug: "06-exploded-key",
    name: "Exploded Key",
    tag: "Form / Exploded",
    borrows: "Borrows hardware layers",
    pushes: "Pushes exploded type",
  },
  {
    n: 7,
    slug: "07-doc-graph",
    name: "Doc Graph",
    tag: "Doc / Graph",
    borrows: "Borrows markdown blocks",
    pushes: "Pushes marginal graph",
  },
  {
    n: 8,
    slug: "08-schematic",
    name: "Schematic",
    tag: "Line / Circuit",
    borrows: "Borrows circuit line-work",
    pushes: "Pushes one live trace",
  },
  {
    n: 9,
    slug: "09-gauge",
    name: "Gauge",
    tag: "Instrument / Arc",
    borrows: "Borrows analog dial",
    pushes: "Pushes flat typography",
  },
  {
    n: 10,
    slug: "10-ascii-index",
    name: "ASCII Index",
    tag: "Data / ASCII",
    borrows: "Borrows terminal output",
    pushes: "Pushes block-char data",
  },
  {
    n: 11,
    slug: "11-module-field",
    name: "Module Field",
    tag: "Grid / Modules",
    borrows: "Borrows modular grid",
    pushes: "Pushes fill rhythm",
  },
  {
    n: 12,
    slug: "12-iso-stack",
    name: "Iso Stack",
    tag: "Form / Iso",
    borrows: "Borrows stacked plates",
    pushes: "Pushes isometric type",
  },
  {
    n: 13,
    slug: "13-type-ladder",
    name: "Type Ladder",
    tag: "Type / Scale",
    borrows: "Borrows type specimen",
    pushes: "Pushes scale as ladder",
  },
  {
    n: 14,
    slug: "14-halftone",
    name: "Halftone",
    tag: "Texture / Dots",
    borrows: "Borrows print texture",
    pushes: "Pushes dot field",
  },
  {
    n: 15,
    slug: "15-terminal",
    name: "Terminal",
    tag: "Code / Tokens",
    borrows: "Borrows code block",
    pushes: "Pushes tokens as object",
  },
  {
    n: 16,
    slug: "16-serial-label",
    name: "Serial Label",
    tag: "Print / Label",
    borrows: "Borrows hardware sticker",
    pushes: "Pushes serial identity",
  },
  {
    n: 17,
    slug: "17-polar-index",
    name: "Polar Index",
    tag: "Data / Radial",
    borrows: "Borrows radial plot",
    pushes: "Pushes eight axes",
  },
  {
    n: 18,
    slug: "18-registration",
    name: "Registration",
    tag: "Print / Marks",
    borrows: "Borrows print registration",
    pushes: "Pushes maximum restraint",
  },
  {
    n: 19,
    slug: "19-concrete-type",
    name: "Concrete Type",
    tag: "Type / Poem",
    borrows: "Borrows editorial type",
    pushes: "Pushes poem as layout",
  },
  {
    n: 20,
    slug: "20-monogram",
    name: "Monogram",
    tag: "Identity / Mark",
    borrows: "Borrows monogram",
    pushes: "Pushes grid + frame",
  },
];

export const getStudy = (slug: string) =>
  studies.find((study) => study.slug === slug);

export const pad = (n: number) => String(n).padStart(2, "0");
