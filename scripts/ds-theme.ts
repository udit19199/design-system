import { readFileSync, writeFileSync } from "node:fs";
import { OUTPUTS, contrastChecks, generateAxes, generateCss, parseFrontMatter } from "../lib/ds.ts";

const spec = parseFrontMatter(readFileSync("DESIGN.md", "utf8"));
writeFileSync(OUTPUTS.css, generateCss(spec));
writeFileSync(OUTPUTS.axes, generateAxes(spec));

const checks = contrastChecks(spec);
const failing = checks.filter((c) => c.ratio < c.min);
const lowest = [...checks].sort((a, b) => a.ratio / a.min - b.ratio / b.min).slice(0, 6);
console.log(`Wrote ${OUTPUTS.css} and ${OUTPUTS.axes}. ${checks.length} contrast pairs, ${failing.length} failing.`);
for (const c of failing.length ? failing : lowest) {
  console.log(`${c.ratio < c.min ? "FAIL" : "low "} ${c.palette}/${c.ground} ${c.fg} on ${c.bg}: ${c.ratio.toFixed(2)} (min ${c.min})`);
}
if (failing.length) process.exit(1);
