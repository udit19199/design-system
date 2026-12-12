import { axes, defaults, presets } from "@/lib/axes";
import { AXES, type Axis } from "@/lib/ds";

export type Config = Record<Axis, string>;

export const initial: Config = { ...defaults };

export const presetFor = (c: Config) =>
  (Object.keys(presets) as (keyof typeof presets)[]).find((p) => AXES.every((a) => presets[p][a] === c[a])) ?? null;

export const presetConfig = (p: keyof typeof presets): Config =>
  Object.fromEntries(AXES.map((a) => [a, presets[p][a]])) as Config;

export const attributes = (c: Config) => ["data-ds", ...AXES.map((a) => `data-${a}="${c[a]}"`)].join(" ");

export const axisOptions = (a: Axis) =>
  Object.entries(axes[a]).map(([value, label]) => ({ value, label: label as string }));

export const presetOptions = (Object.keys(presets) as (keyof typeof presets)[]).map((p) => ({
  value: p,
  label: presets[p].label,
}));
