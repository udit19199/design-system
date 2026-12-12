import { luminance, parseOklch } from "@/lib/ds";

function lum(color: string) {
  const ok = parseOklch(color);
  if (ok) return luminance(ok);
  const lab = color.match(/^lab\(\s*([\d.]+)/);
  if (!lab) return null;
  const l = Number(lab[1]);
  return l > 8 ? ((l + 16) / 116) ** 3 : l / 903.3;
}

export function ratio(fg: Element, bg: Element) {
  const a = lum(getComputedStyle(fg).color);
  const b = lum(getComputedStyle(bg).backgroundColor);
  if (a === null || b === null) return null;
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
