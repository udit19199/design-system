"use client";

import type { KeyboardEvent, MouseEvent } from "react";
import { useRef } from "react";
import Frame from "./Frame";
import { clamp, settle, spring, stepSpring, text, useGrid, useReadout, type Spring } from "./c-grid";

type Node = { id: string; name: string; kids?: Node[] };
type Row = { n: Node; prefix: string; parent: string };

const f = (dir: string, name: string): Node => ({ id: `${dir}/${name}`, name });
const d = (dir: string, name: string, kids: (p: string) => Node[]): Node => {
  const id = `${dir}/${name}`;
  return { id, name: `${name}/`, kids: kids(id) };
};
const TREE = d("", "design-system", (r) => [
  d(r, "app", (p) => [
    d(p, "interactions", (q) => [f(q, "page.tsx"), f(q, "interactions.css")]),
    d(p, "studies", (q) => [d(q, "[slug]", (z) => [f(z, "page.tsx")])]),
    f(p, "layout.tsx"),
    f(p, "page.tsx"),
  ]),
  d(r, "components", (p) => [
    d(p, "interactions", (q) => [f(q, "Frame.tsx"), f(q, "types.ts"), f(q, "batch-c.ts"), f(q, "c-grid.ts")]),
    d(p, "studies", (q) => [f(q, "10-ascii-index.tsx"), f(q, "index.ts")]),
    d(p, "ui", (q) => [f(q, "Button.tsx"), f(q, "ui.css")]),
  ]),
  d(r, "lib", (p) => [f(p, "studies.ts"), f(p, "decisions.ts"), f(p, "axes.ts")]),
  d(r, "scripts", (p) => [f(p, "ds-theme.ts"), f(p, "ds-validate.ts")]),
  f(r, "DESIGN.md"),
  f(r, "AGENTS.md"),
]);
const FOLDERS: string[] = [];
(function collect(n: Node) {
  if (n.kids) {
    FOLDERS.push(n.id);
    n.kids.forEach(collect);
  }
})(TREE);

const MOVE = spring(0.26, 0);

function flat(open: Set<string>) {
  const out: Row[] = [];
  const walk = (n: Node, depth: number, prefix: string, last: boolean, parent: string) => {
    out.push({ n, prefix: depth === 0 ? "" : prefix + (last ? "└─ " : "├─ "), parent });
    if (!n.kids || !open.has(n.id)) return;
    const next = depth === 0 ? "" : prefix + (last ? "   " : "│  ");
    n.kids.forEach((k, i) => walk(k, depth + 1, next, i === n.kids!.length - 1, n.id));
  };
  walk(TREE, 0, "", true, "");
  return out;
}

type State = {
  open: Set<string>;
  y: Map<string, Spring>;
  leaving: Map<string, { row: Row; to: string }>;
  sel: string;
  hover: string;
  off: Spring;
  rows: Row[];
};

export default function BoxTree() {
  const [out, say] = useReadout();
  const init = new Set([TREE.id, "/design-system/components", "/design-system/components/interactions"]);
  const s = useRef<State>({
    open: init,
    y: new Map(flat(init).map((r, i) => [r.n.id, { x: i, v: 0 }])),
    leaving: new Map(),
    sel: "/design-system/components/interactions/c-grid.ts",
    hover: "",
    off: { x: 0, v: 0 },
    rows: flat(init),
  });

  const { ref, grid, kick } = useGrid({
    lead: 1.4,
    frame: (g, dt) => {
      const st = s.current;
      const rows = st.rows;
      const index = new Map(rows.map((r, i) => [r.n.id, i]));
      const view = g.rows - 2;
      const selAt = index.get(st.sel) ?? 0;
      const offTo = clamp(selAt - view + 3, 0, Math.max(0, rows.length - view));
      let moving = false;
      const go = (sp: Spring, to: number) => {
        if (g.reduced) {
          sp.x = to;
          sp.v = 0;
        }
        stepSpring(sp, to, MOVE, dt);
        if (!settle(sp, to, 0.01)) moving = true;
      };
      go(st.off, offTo);
      rows.forEach((r, i) => {
        const sp = st.y.get(r.n.id) ?? { x: i, v: 0 };
        st.y.set(r.n.id, sp);
        go(sp, i);
      });
      st.leaving.forEach((l, id) => {
        const sp = st.y.get(id);
        const to = index.get(l.to) ?? 0;
        if (!sp) return st.leaving.delete(id);
        go(sp, to);
        if (Math.round(sp.x) <= to) {
          st.leaving.delete(id);
          st.y.delete(id);
        }
      });

      const screen = (id: string) => Math.round((st.y.get(id)?.x ?? 0) - st.off.x) + 1;
      const taken = new Set<number>();
      const draw = (r: Row, leaving: boolean) => {
        const at = screen(r.n.id);
        if (r.parent && at <= screen(r.parent)) return;
        if (at < 1 || at > view || (leaving && taken.has(at))) return;
        taken.add(at);
        const folder = !!r.n.kids;
        const isOpen = st.open.has(r.n.id);
        const sel = r.n.id === st.sel;
        if (r.n.id === st.hover && !sel) {
          g.ctx.fillStyle = g.c.paper;
          g.ctx.fillRect(0, g.oy + at * g.lh, g.w, g.lh);
        }
        text(g, 2, at, r.prefix, g.c.ink3);
        const c = 2 + r.prefix.length;
        if (folder) text(g, c, at, isOpen ? "▾" : "▸", sel ? g.c.accent : g.c.ink3);
        text(g, c + (folder ? 2 : 0), at, r.n.name, sel ? g.c.accent : folder ? g.c.ink : g.c.ink2);
        if (sel) text(g, c + (folder ? 2 : 0) + r.n.name.length + 1, at, "◀", g.c.accent);
      };
      rows.forEach((r) => draw(r, false));
      st.leaving.forEach((l) => draw(l.row, true));

      const open = FOLDERS.filter((id) => st.open.has(id)).length;
      const path = st.sel.replace("/design-system/", "");
      say(`open ${open}/${FOLDERS.length}  rows ${String(rows.length).padStart(2)}  sel ${path.length > 26 ? "…" + path.slice(-25) : path}`);
      return moving || st.leaving.size > 0;
    },
  });

  const toggle = (id: string, animate: boolean) => {
    const st = s.current;
    const before = st.rows;
    if (st.open.has(id)) st.open.delete(id);
    else st.open.add(id);
    const after = flat(st.open);
    const ids = new Set(after.map((r) => r.n.id));
    const was = new Set(before.map((r) => r.n.id));
    const from = st.y.get(id)?.x ?? 0;
    before.forEach((r) => {
      if (!ids.has(r.n.id)) st.leaving.set(r.n.id, { row: r, to: id });
    });
    after.forEach((r) => {
      if (!was.has(r.n.id)) st.y.set(r.n.id, { x: from, v: 0 });
    });
    st.rows = after;
    if (!animate) {
      st.leaving.forEach((_, k) => st.y.delete(k));
      st.leaving.clear();
      after.forEach((r, i) => st.y.set(r.n.id, { x: i, v: 0 }));
    }
    kick();
  };

  const rowAt = (e: MouseEvent<HTMLCanvasElement>) => {
    const g = grid.current;
    if (!g) return null;
    const st = s.current;
    const y = e.clientY - e.currentTarget.getBoundingClientRect().top;
    const at = Math.floor((y - g.oy) / g.lh) - 1 + Math.round(st.off.x);
    return st.rows[at] ?? null;
  };

  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const st = s.current;
    const i = st.rows.findIndex((r) => r.n.id === st.sel);
    const row = st.rows[i];
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      st.sel = st.rows[clamp(i + (e.key === "ArrowDown" ? 1 : -1), 0, st.rows.length - 1)].n.id;
      const g = grid.current;
      if (g) {
        const view = g.rows - 2;
        const j = st.rows.findIndex((r) => r.n.id === st.sel);
        st.off = { x: clamp(j - view + 3, 0, Math.max(0, st.rows.length - view)), v: 0 };
      }
      kick();
    } else if (e.key === "ArrowRight" && row?.n.kids && !st.open.has(row.n.id)) toggle(row.n.id, false);
    else if (e.key === "ArrowLeft") {
      if (row?.n.kids && st.open.has(row.n.id) && row.parent) toggle(row.n.id, false);
      else if (row?.parent && row.parent !== TREE.id) {
        st.sel = row.parent;
        kick();
      }
    } else if ((e.key === "Enter" || e.key === " ") && row?.n.kids && row.parent) toggle(row.n.id, false);
    else return;
    e.preventDefault();
  };

  return (
    <Frame
      n={28}
      name="Box tree"
      hint="click a folder · arrows jump without motion"
      formula="├─ └─ │ · y_i → i, spring 260ms, children clip under parent"
      readout={<span ref={out}>{"open 3/11  rows 14  sel …ts/interactions/c-grid.ts"}</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="File tree. Click a folder to open or close it. Arrow keys move the selection; right opens, left closes."
        onKeyDown={key}
        onPointerMove={(e) => {
          const id = e.pointerType === "mouse" ? (rowAt(e)?.n.id ?? "") : "";
          if (id !== s.current.hover) {
            s.current.hover = id;
            kick();
          }
        }}
        onPointerLeave={() => {
          s.current.hover = "";
          kick();
        }}
        onClick={(e) => {
          const r = rowAt(e);
          if (!r) return;
          s.current.sel = r.n.id;
          if (r.n.kids && r.parent) toggle(r.n.id, true);
          else kick();
        }}
      />
    </Frame>
  );
}
