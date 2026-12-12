export const typeDirections = [
  { id: "instrument", name: "Instrument", note: "Barlow, with Barlow Condensed labels. DIN lineage: the lettering on dials, panels and road signs.", sans: "var(--font-barlow), sans-serif", label: "var(--font-barlow-condensed), sans-serif", track: "0.04em" },
  { id: "manual", name: "Manual", note: "IBM Plex Sans with Plex Mono. The face of IBM hardware and its manuals.", sans: "var(--font-plex-sans), sans-serif", label: "var(--font-plex), monospace", track: "0.06em" },
  { id: "engraved", name: "Engraved", note: "Archivo, expanded for titles and labels like an engraved front panel, normal width for reading.", sans: "var(--font-archivo), sans-serif", label: "var(--font-archivo), sans-serif", track: "0.08em", stretch: "125%" },
  { id: "display", name: "Display", note: "Doto dot-matrix for labels and readouts, Atkinson Hyperlegible Next for text. An LCD next to a printed legend.", sans: "var(--font-atkinson), sans-serif", label: "var(--font-doto), monospace", track: "0.04em", size: "14px", weight: "800" },
  { id: "terminal", name: "Terminal", note: "Martian Mono everywhere, wide for titles, narrow for readouts.", sans: "var(--font-martian), monospace", label: "var(--font-martian), monospace", track: "0.02em" },
] as const;

export const blueDirections = [
  { id: "cyanotype", name: "Cyanotype", note: "Prussian blue from blueprint paper, lifted to read on dark.", accent: "oklch(0.68 0.11 242)", bright: "oklch(0.76 0.09 242)", hue: 242 },
  { id: "phosphor", name: "Phosphor", note: "A lit oscilloscope trace: cyan-leaning and luminous.", accent: "oklch(0.78 0.12 222)", bright: "oklch(0.85 0.09 222)", hue: 222 },
  { id: "enamel", name: "Enamel", note: "The blue of a painted instrument dial. True blue, no violet.", accent: "oklch(0.64 0.15 250)", bright: "oklch(0.72 0.12 250)", hue: 250 },
  { id: "steel", name: "Steel", note: "Aviation instrument blue-grey. Barely a colour.", accent: "oklch(0.72 0.065 240)", bright: "oklch(0.8 0.05 240)", hue: 240 },
  { id: "ice", name: "Ice", note: "Pale blueprint line. Reads as light, not as colour.", accent: "oklch(0.84 0.08 220)", bright: "oklch(0.9 0.05 220)", hue: 220 },
] as const;
