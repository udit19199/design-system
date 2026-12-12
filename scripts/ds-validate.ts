import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { OUTPUTS, contrastChecks, generateAxes, generateCss, parseFrontMatter } from "../lib/ds.ts";
import type { ComponentMeta } from "../components/ui/meta.ts";

const UI = "components/ui";
const SCOPE = [UI, "app"];
const LAB = ["app/studies", "app/type", "app/system", "app/interactions", "app/styles", "app/fonts", "app/page.tsx", "app/layout.tsx"];
const TAG = String.raw`(?:[^>{}]|\{(?:[^{}]|\{[^{}]*\})*\})*`;
const checked = (f: string) => SCOPE.some((d) => f.startsWith(d + "/")) && !LAB.some((l) => f === l || f.startsWith(l + "/")) && /\.(tsx?|css)$/.test(f);
const errors: string[] = [];
const report = (file: string, line: number, rule: string, message: string) => errors.push(`${file}:${line} ${rule} ${message}`);
const lineOf = (text: string, index: number) => text.slice(0, index).split("\n").length;

if (process.argv.includes("--hook")) {
  const input = JSON.parse(readFileSync(0, "utf8") || "{}") as { tool_input?: { file_path?: string } };
  const file = relative(process.cwd(), input.tool_input?.file_path ?? "");
  if (file !== "DESIGN.md" && !checked(file)) process.exit(0);
}

const spec = parseFrontMatter(readFileSync("DESIGN.md", "utf8"));
if (readFileSync(OUTPUTS.css, "utf8") !== generateCss(spec) || readFileSync(OUTPUTS.axes, "utf8") !== generateAxes(spec)) {
  report(OUTPUTS.css, 1, "theme-drift", "differs from DESIGN.md. Run `npm run ds:theme`.");
}
for (const c of contrastChecks(spec).filter((c) => c.ratio < c.min)) {
  report("DESIGN.md", 1, "contrast", `${c.palette}/${c.ground}: ${c.fg} on ${c.bg} is ${c.ratio.toFixed(2)}, needs ${c.min}. Move its lightness in DESIGN.md.`);
}

const files = SCOPE.flatMap((dir) => readdirSync(dir, { recursive: true, encoding: "utf8" }).map((f) => join(dir, f))).filter((f) =>
  checked(f) && !f.endsWith(".ts"),
);
const metas: ComponentMeta[] = [];
for (const f of readdirSync(UI).filter((f) => f.endsWith(".meta.ts"))) {
  metas.push(...(Object.values(await import(`../${UI}/${f}`)) as ComponentMeta[]));
}

const defined = new Set<string>();
const collect = (text: string) => {
  for (const m of text.matchAll(/(?:^|[\s{;"'])--([\w-]+)\s*["']?\s*:/g)) defined.add(m[1]);
};
collect(readFileSync(OUTPUTS.css, "utf8"));
for (const m of readFileSync("app/layout.tsx", "utf8").matchAll(/variable: "--([\w-]+)"/g)) defined.add(m[1]);
for (const f of files) collect(readFileSync(f, "utf8"));
for (const f of files) for (const m of readFileSync(f, "utf8").matchAll(/`--([\w-]+)-\$\{/g)) defined.add(`${m[1]}-*`);

for (const file of files) {
  const text = readFileSync(file, "utf8");
  const hex = file.endsWith(".tsx") ? /["'`]#[0-9a-fA-F]{3,8}["'`]/ : /#[0-9a-fA-F]{3,8}\b(?![\w-])/;
  for (const m of text.matchAll(new RegExp(`${hex.source}|\\b(?:rgba?|hsla?|oklch|lab|lch)\\(`, "g"))) {
    report(file, lineOf(text, m.index), "raw-color", `"${m[0]}" is not a role. Use a token from DESIGN.md (Colors).`);
  }
  for (const m of text.matchAll(/var\(--([\w-]+)\)/g)) {
    const name = m[1];
    if (!defined.has(name) && ![...defined].some((d) => d.endsWith("-*") && name.startsWith(d.slice(0, -1)))) {
      report(file, lineOf(text, m.index), "unknown-token", `--${name} is not defined in DESIGN.md. Add it there or use an existing role.`);
    }
  }
  if (!file.endsWith(".tsx")) continue;

  const callSite = !file.startsWith(UI + "/");
  for (const meta of metas) {
    if (callSite) {
      for (const el of meta.replaces) {
        for (const m of text.matchAll(new RegExp(`<${el}[\\s>]`, "g"))) {
          report(file, lineOf(text, m.index), "raw-element", `<${el}> has a system component. Use <${meta.component}>, e.g. ${meta.example}`);
        }
      }
    }
    const max = meta.limits?.maxLabelChars;
    if (max) {
      const labels = [
        ...text.matchAll(new RegExp(`<${meta.component}\\b${TAG}>([^<{]+)</${meta.component}>`, "g")),
        ...text.matchAll(new RegExp(`<${meta.component}\\b${TAG}?\\b(?:label|title)="([^"]+)"`, "g")),
      ];
      for (const m of labels) {
        const label = m[1].trim();
        if (label.length > max) {
          report(file, lineOf(text, m.index), "max-label-chars", `${meta.component} label "${label}" is ${label.length} characters; shorten it to ${max}.`);
        }
      }
    }
    const per = meta.limits?.maxPerView;
    if (per) {
      const hits = [...text.matchAll(new RegExp(`<${meta.component}\\b${TAG}\\b${per.prop}="${per.value}"`, "g"))];
      if (hits.length > per.max) {
        report(file, lineOf(text, hits[per.max].index), "max-per-view", `${hits.length} ${meta.component}s with ${per.prop}="${per.value}"; keep ${per.max} per view and use another variant for the rest.`);
      }
    }
  }
}

const exported = [...readFileSync(`${UI}/index.ts`, "utf8").matchAll(/export \{ (\w+) \}/g)].map((m) => m[1]);
const sink = files.filter((f) => f.startsWith("app/kitchen-sink/")).map((f) => readFileSync(f, "utf8")).join("\n");
for (const name of exported) {
  if (!new RegExp(`<${name}\\b`).test(sink)) report("app/kitchen-sink", 1, "sink-incomplete", `<${name}> is not shown on the kitchen sink. Add a cell for it in Components.tsx.`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(process.argv.includes("--hook") ? 2 : 1);
}
console.log(`ds:check clean: ${files.length} files, ${metas.length} components.`);
