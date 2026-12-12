export type Palette = {
  id: string;
  name: string;
  nh: number;
  nc: number;
  accent: string;
  bright: string;
  note: string;
  checks: string;
};

export const palettes: Palette[] = [
  {
    id: "graphite",
    name: "Graphite",
    nh: 0,
    nc: 0,
    accent: "oklch(0.662 0.162 262.5)",
    bright: "oklch(0.742 0.126 262.5)",
    note: "Pure grey surfaces; your blue is the only colour.",
    checks: "Dark label on button 6.0:1 · blue on cards 5.6:1"
  },
  {
    id: "signal",
    name: "Signal",
    nh: 262.5,
    nc: 0.008,
    accent: "oklch(0.662 0.162 262.5)",
    bright: "oklch(0.742 0.126 262.5)",
    note: "Your current blue on slate-black greys.",
    checks: "Dark label on button 6.0:1 · blue on cards 5.6:1"
  },
  {
    id: "cobalt",
    name: "Cobalt",
    nh: 266,
    nc: 0.018,
    accent: "oklch(0.65 0.177 266)",
    bright: "oklch(0.73 0.132 266)",
    note: "Deeper, more saturated blue on navy-black.",
    checks: "Dark label on button 5.69:1 · blue on cards 5.3:1"
  },
  {
    id: "azure",
    name: "Azure",
    nh: 248,
    nc: 0.01,
    accent: "oklch(0.7 0.14 248)",
    bright: "oklch(0.78 0.112 248)",
    note: "Sky blue leaning cyan, on cool greys.",
    checks: "Dark label on button 7.1:1 · blue on cards 6.6:1"
  },
  {
    id: "steel",
    name: "Steel",
    nh: 255,
    nc: 0.012,
    accent: "oklch(0.68 0.09 255)",
    bright: "oklch(0.76 0.09 255)",
    note: "Muted grey-blue; calm, low saturation.",
    checks: "Dark label on button 6.6:1 · blue on cards 6.1:1"
  }
];

export const paletteKey = "system-palette";

export const applyPalette = (p: Palette) => {
  const root = document.documentElement.style;
  root.setProperty("--n-h", String(p.nh));
  root.setProperty("--n-c", String(p.nc));
  root.setProperty("--accent", p.accent);
  root.setProperty("--accent-bright", p.bright);
};
