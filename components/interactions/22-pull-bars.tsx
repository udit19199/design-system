"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useRef } from "react";
import Frame from "./Frame";
import {
  band,
  block,
  capture,
  clamp,
  local,
  num,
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

const NAMES = ["type", "shape", "depth", "motion", "ground", "texture", "focus", "voice"];
const START = [0.72, 0.38, 0.54, 0.48, 0.31, 0.64, 0.45, 1];
const CATCH = spring(0.32, 0.15);
const BACK = spring(0.3, 0);

type Layout = { bw: number; gap: number; L: number; top: number; H: number; base: number };
type State = { v: Spring[]; to: number[]; held: number; sel: number; back: boolean[] };

const layout = (g: Grid): Layout => {
  const n = NAMES.length;
  const gap = 2;
  const bw = clamp(Math.floor((g.cols - 6 - (n - 1) * gap) / n), 2, 5);
  const width = n * bw + (n - 1) * gap;
  const L = Math.floor((g.cols - width + 4) / 2);
  const top = 3;
  const H = g.rows - top - 3;
  return { bw, gap, L, top, H, base: top + H };
};

const valueAt = (g: Grid, l: Layout, y: number) => (g.oy + l.base * g.lh - y) / (l.H * g.lh);
const barAt = (l: Layout, g: Grid, x: number) =>
  clamp(Math.floor(((x - g.ox) / g.cw - l.L + l.gap / 2) / (l.bw + l.gap)), 0, NAMES.length - 1);

export default function PullBars() {
  const [out, say] = useReadout();
  const s = useRef<State>({
    v: START.map((x) => ({ x, v: 0 })),
    to: [...START],
    held: -1,
    sel: 7,
    back: START.map(() => false),
  });
  const last = useRef<{ i: number; v: number } | null>(null);

  const { ref, grid, kick } = useGrid({
    frame: (g, dt) => {
      const st = s.current;
      const l = layout(g);
      let moving = st.held >= 0;
      st.v.forEach((sp, i) => {
        if (i === st.held) return;
        if (g.reduced) {
          sp.x = st.to[i];
          sp.v = 0;
          return;
        }
        stepSpring(sp, st.to[i], st.back[i] ? BACK : CATCH, dt);
        if (!settle(sp, st.to[i], 0.0005)) moving = true;
      });

      text(g, l.L - 4, l.top, "100", g.c.ink3);
      text(g, l.L - 3, l.top + Math.round(l.H / 2), "50", g.c.ink3);
      text(g, l.L - 2, l.base - 1, "0", g.c.ink3);
      for (let c = l.L - 1; c < l.L + NAMES.length * (l.bw + l.gap) - l.gap + 1; c++) {
        put(g, c, l.base, "-", g.c.line);
      }

      st.v.forEach((sp, i) => {
        const col = l.L + i * (l.bw + l.gap);
        const live = i === st.held || i === st.sel;
        const color = i === st.held ? g.c.accent : g.c.ink;
        const rowsFull = sp.x * l.H;
        for (let r = 0; r < Math.max(l.H, Math.ceil(rowsFull)); r++) {
          const fill = clamp(rowsFull - r, 0, 1);
          for (let k = 0; k < l.bw; k++) {
            if (fill > 0) block(g, col + k, l.base - 1 - r, fill, color);
            else if (r < l.H) put(g, col + k, l.base - 1 - r, "·", g.c.line);
          }
        }
        const label = String(Math.round(clamp(sp.x, 0, 1) * 100)).padStart(l.bw >= 3 ? 3 : 2);
        text(g, col + l.bw - label.length, l.base + 1, label, live ? g.c.accent : g.c.ink3);
        if (i === st.sel) text(g, col, l.base + 2, "^".padStart(Math.ceil(l.bw / 2)), g.c.accent);
      });

      const sel = st.held >= 0 ? st.held : st.sel;
      text(g, l.L - 4, 1, `[ ${NAMES[sel].toUpperCase()} ]`, g.c.ink);
      const mean = st.v.reduce((a, b) => a + clamp(b.x, 0, 1), 0) / NAMES.length;
      say(`bar ${NAMES[sel].padEnd(7)} v ${num(clamp(st.v[sel].x, 0, 1), 3, 5)}  μ ${num(mean, 3, 5)}  ${st.held >= 0 ? "held" : "free"}`);
      return moving;
    },
  });

  const paint = (e: PointerEvent<HTMLCanvasElement>, first: boolean) => {
    const g = grid.current;
    if (!g) return;
    const st = s.current;
    const l = layout(g);
    const p = local(e);
    const i = barAt(l, g, p.x);
    const raw = valueAt(g, l, p.y);
    const prev = last.current;
    if (prev && !first && prev.i !== i) {
      const step = Math.sign(i - prev.i);
      for (let j = prev.i + step; j !== i; j += step) {
        const t = (j - prev.i) / (i - prev.i);
        st.to[j] = clamp(prev.v + (raw - prev.v) * t, 0, 1);
        st.back[j] = false;
      }
      if (st.held >= 0) {
        st.to[st.held] = clamp(st.v[st.held].x, 0, 1);
        st.back[st.held] = true;
      }
    }
    st.held = i;
    st.sel = i;
    st.v[i].x = band(raw, 0, 1, 0.3);
    st.v[i].v = 0;
    last.current = { i, v: clamp(raw, 0, 1) };
    kick();
  };

  const up = () => {
    const st = s.current;
    if (st.held < 0) return;
    st.to[st.held] = clamp(st.v[st.held].x, 0, 1);
    st.back[st.held] = true;
    st.held = -1;
    last.current = null;
    kick();
  };

  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const st = s.current;
    const step = e.shiftKey ? 0.25 : 1 / 16;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      st.sel = clamp(st.sel + (e.key === "ArrowLeft" ? -1 : 1), 0, NAMES.length - 1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      const v = clamp(st.to[st.sel] + (e.key === "ArrowUp" ? step : -step), 0, 1);
      st.to[st.sel] = v;
      st.v[st.sel] = { x: v, v: 0 };
    } else return;
    e.preventDefault();
    kick();
  };

  return (
    <Frame
      n={22}
      name="Pull bars"
      hint="drag a bar · sweep across"
      formula="h = ⌊v·8H⌋ / 8 rows · ▁▂▃▄▅▆▇█ · past 1: rubber 0.55"
      readout={<span ref={out}>{"bar voice   v 1.000  μ 0.565  free"}</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="Block bar chart. Drag a bar up or down, or use arrow keys to pick and set a bar."
        onPointerDown={(e) => {
          capture(e);
          paint(e, true);
        }}
        onPointerMove={(e) => {
          if (s.current.held >= 0) paint(e, false);
        }}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      />
    </Frame>
  );
}
