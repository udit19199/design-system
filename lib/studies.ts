export type Study = {
  n: number;
  slug: string;
  name: string;
  tag: string;
  about: string;
  borrows: string;
  pushes: string;
  rev?: number;
  revs?: Record<number, number>;
};

export const studies: Study[] = [
  { n: 1, slug: "01-node-map", name: "Node Map", tag: "Text / Graph", about: "A markdown file tree treated as a type specimen: files are nodes, sizes are metadata, the branch is the only accent.", borrows: "Borrows file-tree structure", pushes: "Pushes type-as-node", revs: { 2: 2, 3: 2 } },
  { n: 2, slug: "02-datasheet", name: "Datasheet", tag: "Spec / Table", about: "A hardware spec sheet for the design tokens: every value gets a nominal, a tolerance and a unit.", borrows: "Borrows spec-sheet rules", pushes: "Pushes color as a row", revs: { 3: 2 } },
  { n: 3, slug: "03-composing-stick", name: "Composing Stick", tag: "Type / Metal", about: "Metal type sorts locked in a composing stick: the gauge, the nick, the body size and one accent sort.", borrows: "Borrows letterpress sorts", pushes: "Pushes the stick as a specimen", rev: 2 },
  { n: 4, slug: "04-detent-knob", name: "Detent Knob", tag: "Hardware / Control", about: "A physical control with real detents: the ring, the lit arc and the cap all follow one value you can drag.", borrows: "Borrows physical detents", pushes: "Pushes live control" },
  { n: 5, slug: "05-dot-matrix", name: "Dot Matrix", tag: "Display / Signal", about: "An LCD dot grid used as a display: a waveform, a dot-font and a level chart.", borrows: "Borrows LCD grid", pushes: "Pushes dotted waveform", revs: { 2: 2, 3: 2 } },
  { n: 6, slug: "06-exploded-key", name: "Exploded Key", tag: "Form / Exploded", about: "The layers of a keycap: exploded, sectioned and listed as parts.", borrows: "Borrows hardware layers", pushes: "Pushes exploded type", revs: { 2: 2, 3: 2 } },
  { n: 7, slug: "07-doc-graph", name: "Doc Graph", tag: "Doc / Graph", about: "A markdown document as a node graph, an inspector and a plain page.", borrows: "Borrows markdown blocks", pushes: "Pushes marginal graph", revs: { 1: 2, 2: 2 } },
  { n: 8, slug: "08-schematic", name: "Schematic", tag: "Line / Circuit", about: "Circuit-drawing language: wires, components and a signal path, with the live path in accent.", borrows: "Borrows circuit line-work", pushes: "Pushes one live trace" },
  { n: 9, slug: "09-gauge", name: "Gauge", tag: "Instrument / Arc", about: "An instrument face, a calibration card and a vertical level ladder.", borrows: "Borrows analog dial", pushes: "Pushes flat typography", revs: { 2: 2, 3: 2 } },
  { n: 10, slug: "10-ascii-index", name: "ASCII Index", tag: "Data / ASCII", about: "A style index rendered as terminal block characters, then as a dot-leader index and a bar chart.", borrows: "Borrows terminal output", pushes: "Pushes block-char data" },
  { n: 11, slug: "11-module-field", name: "Module Field", tag: "Grid / Modules", about: "A modular grid with a fill key: ink, hatch, dot, ring and one accent cell.", borrows: "Borrows modular grid", pushes: "Pushes fill rhythm" },
  { n: 12, slug: "12-iso-stack", name: "Iso Stack", tag: "Form / Iso", about: "Isometric plates stacked, then one plate in plan view.", borrows: "Borrows stacked plates", pushes: "Pushes isometric type", revs: { 3: 2 } },
  { n: 13, slug: "13-baseline-ruler", name: "Baseline Ruler", tag: "Type / Measure", about: "A measuring instrument for type: baselines, cap height, leading and angles.", borrows: "Borrows the type gauge", pushes: "Pushes type as dimension", rev: 2 },
  { n: 14, slug: "14-patch-bay", name: "Patch Bay", tag: "Hardware / Routing", about: "A patch panel of jacks and cables, with the routing drawn as curves and one live cable in accent.", borrows: "Borrows rack hardware", pushes: "Pushes routes as line-work", rev: 2 },
  { n: 15, slug: "15-changelog", name: "Changelog", tag: "Doc / Release", about: "A release log as a document: versions, dates, tags and one accent entry.", borrows: "Borrows release notes", pushes: "Pushes version as type", rev: 2 },
  { n: 16, slug: "16-serial-label", name: "Serial Label", tag: "Print / Label", about: "A hardware sticker: alone, applied to a device, and as a sheet.", borrows: "Borrows hardware sticker", pushes: "Pushes serial identity", revs: { 2: 2 } },
  { n: 17, slug: "17-polar-index", name: "Polar Index", tag: "Data / Radial", about: "Eight axes as a table, as 72 ticks and as a filled profile.", borrows: "Borrows radial plot", pushes: "Pushes eight axes", revs: { 1: 2 } },
  { n: 18, slug: "18-registration", name: "Registration", tag: "Print / Marks", about: "Print registration marks: crop marks, trim, the crosshair that aligns every plate, and a colour bar.", borrows: "Borrows print registration", pushes: "Pushes maximum restraint" },
  { n: 19, slug: "19-colophon", name: "Colophon", tag: "Book / End", about: "The end page of a book: what it was set in, on what, by whom, in which edition.", borrows: "Borrows the colophon", pushes: "Pushes type as record", rev: 2 },
  { n: 20, slug: "20-monogram", name: "Monogram", tag: "Identity / Mark", about: "A personal mark in a technical frame: the U, the square and the coordinates.", borrows: "Borrows monogram", pushes: "Pushes grid + frame" },
];

export const getStudy = (slug: string) => studies.find((study) => study.slug === slug);

export const pad = (n: number) => String(n).padStart(2, "0");

export const ratingKey = (study: Study, variant: number) => {
  const rev = study.revs?.[variant] ?? study.rev;
  return "study-" + pad(study.n) + (rev ? "-r" + rev : "") + "-v" + variant;
};
