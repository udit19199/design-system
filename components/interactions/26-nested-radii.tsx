"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useRef } from "react";
import Frame from "./Frame";
import {
  band,
  capture,
  clamp,
  cx,
  cy,
  local,
  put,
  settle,
  spring,
  stepSpring,
  text,
  useGrid,
  useReadout,
  type Grid,
  type Spring,
} from "./c-grid";

const BACK = spring(0.3, 0);
const K = 1 / (Math.SQRT2 - 1);

type Mode = "radius" | "inset" | null;
type State = { R: Spring; p: Spring; mode: Mode; R0: number; p0: number; d0: number };
type Rect = { x: number; y: number; hx: number; hy: number; r: number };

const sd = (b: Rect, px: number, py: number) => {
  const qx = Math.abs(px - b.x) - (b.hx - b.r);
  const qy = Math.abs(py - b.y) - (b.hy - b.r);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - b.r;
};

const outer = (g: Grid, R: number): Rect => {
  const hx = Math.floor((g.cols - 10) / 2) * g.cw;
  const hy = Math.floor((g.rows - 5) / 2) * g.lh;
  return { x: cx(g, Math.floor(g.cols / 2)), y: cy(g, Math.floor(g.rows / 2) + 1), hx, hy, r: clamp(R, 0, Math.min(hx, hy)) };
};
const diag = (o: Rect, x: number, y: number) => (o.hx - Math.abs(x - o.x) + o.hy - Math.abs(y - o.y)) / Math.SQRT2;
const inner = (o: Rect, p: number): Rect => ({ ...o, hx: o.hx - p, hy: o.hy - p, r: Math.max(0, o.r - p) });
const limits = (g: Grid) => {
  const o = outer(g, 0);
  const m = Math.min(o.hx, o.hy);
  return { R: m, p: m - g.lh * 2 };
};

function outline(g: Grid, b: Rect, color: string) {
  for (let r = 0; r < g.rows; r++) {
    for (let c = 0; c < g.cols; c++) {
      const x = cx(g, c);
      const y = cy(g, r);
      const d = sd(b, x, y);
      if (Math.abs(d) > g.lh) continue;
      const nx = sd(b, x + 1, y) - sd(b, x - 1, y);
      const ny = sd(b, x, y + 1) - sd(b, x, y - 1);
      const n = Math.hypot(nx, ny) || 1;
      const ax = nx / n;
      const ay = ny / n;
      if (Math.abs(d) > 0.42 * (Math.abs(ax) * g.cw + Math.abs(ay) * g.lh)) continue;
      let ch: string;
      if (Math.abs(ay) > 0.88) {
        const f = (-d * ay) / g.lh;
        ch = f < -0.2 ? "¯" : f > 0.2 ? "_" : "-";
      } else if (Math.abs(ax) > 0.88) ch = "|";
      else ch = ax * ay > 0 ? "/" : "\\";
      put(g, c, r, ch, color);
    }
  }
}

export default function NestedRadii() {
  const [out, say] = useReadout();
  const s = useRef<State>({ R: { x: 56, v: 0 }, p: { x: 26, v: 0 }, mode: null, R0: 0, p0: 0, d0: 0 });

  const { ref, grid, kick } = useGrid({
    size: 11,
    lead: 1.25,
    frame: (g, dt) => {
      const st = s.current;
      const lim = limits(g);
      let moving = st.mode !== null;
      if (!st.mode) {
        for (const [sp, hi] of [
          [st.R, lim.R],
          [st.p, lim.p],
        ] as const) {
          const to = clamp(sp.x, 0, hi);
          if (g.reduced) {
            sp.x = to;
            sp.v = 0;
          }
          stepSpring(sp, to, BACK, dt);
          if (!settle(sp, to, 0.05)) moving = true;
        }
      }
      const o = outer(g, st.R.x);
      const i = inner(o, Math.max(0, st.p.x));
      if (st.mode) outline(g, { ...i, r: Math.min(o.r, Math.min(i.hx, i.hy)) }, g.c.line);
      outline(g, o, g.c.ink);
      outline(g, i, g.c.accent);

      const row = Math.floor(g.rows / 2) + 1;
      const c0 = Math.round((o.x - o.hx - g.ox) / g.cw - 0.5);
      const c1 = Math.round((i.x - i.hx - g.ox) / g.cw - 0.5);
      if (c1 - c0 >= 3) {
        put(g, c0 + 1, row, "◀", g.c.ink3);
        for (let c = c0 + 2; c < c1 - 1; c++) put(g, c, row, "-", g.c.ink3);
        put(g, c1 - 1, row, "▶", g.c.ink3);
        text(g, Math.round((c0 + c1) / 2), row - 1, "p", st.mode === "inset" ? g.c.accent : g.c.ink3);
      }
      const R = Math.round(o.r);
      const p = Math.round(Math.max(0, st.p.x));
      const r = Math.round(i.r);
      const top = Math.round((o.y - o.hy - g.oy) / g.lh - 0.5);
      text(g, c0, top - 1, `R ${R}`, st.mode === "radius" ? g.c.accent : g.c.ink3);
      const l1 = `R ${R} − p ${p}`;
      const l2 = `r = ${r}`;
      const mid = Math.floor(g.cols / 2);
      text(g, mid - Math.floor(l1.length / 2), row - 1, l1, g.c.ink2);
      text(g, mid - Math.floor(l2.length / 2), row + 1, l2, g.c.accent);

      say(`R ${String(R).padStart(3)}px  p ${String(p).padStart(3)}px  r ${String(r).padStart(3)}px  ${(st.mode ?? "free").padEnd(6)}`);
      return moving;
    },
  });

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = grid.current;
    if (!g) return;
    capture(e);
    const st = s.current;
    const pt = local(e);
    const o = outer(g, st.R.x);
    const d = sd(o, pt.x, pt.y);
    st.R0 = st.R.x;
    st.p0 = st.p.x;
    st.R.v = 0;
    st.p.v = 0;
    if (d > -g.lh) {
      st.mode = "radius";
      st.d0 = diag(o, pt.x, pt.y);
    } else {
      st.mode = "inset";
      st.d0 = -d;
    }
    kick();
  };

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = grid.current;
    const st = s.current;
    if (!g || !st.mode) return;
    const pt = local(e);
    const lim = limits(g);
    const o = outer(g, st.R.x);
    if (st.mode === "radius") {
      st.R.x = band(st.R0 + (diag(o, pt.x, pt.y) - st.d0) * K, 0, lim.R, 30);
    } else {
      const d = -sd(outer(g, st.R0), pt.x, pt.y);
      st.p.x = band(st.p0 + d - st.d0, 0, lim.p, 30);
    }
    kick();
  };

  const up = () => {
    s.current.mode = null;
    kick();
  };

  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const g = grid.current;
    if (!g) return;
    const st = s.current;
    const lim = limits(g);
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      st.p = { x: clamp(Math.round(st.p.x) + (e.key === "ArrowRight" ? 2 : -2), 0, lim.p), v: 0 };
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      st.R = { x: clamp(Math.round(st.R.x) + (e.key === "ArrowUp" ? 4 : -4), 0, lim.R), v: 0 };
    } else return;
    e.preventDefault();
    kick();
  };

  return (
    <Frame
      n={26}
      name="Nested radii"
      hint="drag the rim for R · the inside for inset"
      formula="r_inner = max(0, R_outer − inset) · outline where |sdf| < ½ cell"
      readout={<span ref={out}>{"R  56px  p  26px  r  30px  free  "}</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="Nested rounded boxes. Drag the outer rim to change the outer radius, drag inside to change the inset. Arrow keys: left and right for inset, up and down for radius."
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      />
    </Frame>
  );
}
