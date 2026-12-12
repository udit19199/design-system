"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useRef } from "react";
import Frame from "./Frame";
import { block, capture, clamp, local, put, seeded, text, useGrid, useReadout, type Grid } from "./c-grid";

const FADE = 360;

type Layout = { L: number; N: number; top: number; H: number; base: number };
type State = {
  v: number[];
  touched: number[];
  drawing: boolean;
  last: { i: number; v: number } | null;
  cursor: number;
  released: number;
  stroke: number;
};

const layout = (g: Grid): Layout => {
  const L = 5;
  const top = 2;
  const H = g.rows - 7;
  return { L, N: g.cols - L - 2, top, H, base: top + H };
};

export default function DrawSparkline() {
  const [out, say] = useReadout();
  const s = useRef<State>({ v: [], touched: [], drawing: false, last: null, cursor: -1, released: 0, stroke: 0 });

  const { ref, grid, kick } = useGrid({
    setup: (g) => {
      const st = s.current;
      const { N } = layout(g);
      const r = seeded(29);
      const a = r() * 6;
      const b = r() * 6;
      const old = st.v;
      st.v = Array.from({ length: N }, (_, i) =>
        old[i] ?? clamp(0.5 + 0.28 * Math.sin(i * 0.22 + a) + 0.12 * Math.sin(i * 0.71 + b), 0.02, 0.98),
      );
      st.touched = Array(N).fill(-Infinity);
    },
    frame: (g, _dt, now) => {
      const st = s.current;
      const l = layout(g);
      text(g, 0, l.top, "1.0", g.c.ink3);
      text(g, 0, l.top + Math.round(l.H / 2), "0.5", g.c.ink3);
      text(g, 2, l.base - 1, "0", g.c.ink3);
      for (let c = l.L - 1; c < l.L + l.N + 1; c++) put(g, c, l.base, "-", g.c.line);
      text(g, 0, l.base + 2, "1row", g.c.ink3);

      const age = st.drawing ? 0 : now - st.released;
      const fading = !st.drawing && age < FADE && !g.reduced;
      st.v.forEach((v, i) => {
        const col = l.L + i;
        const full = v * l.H;
        const hot = st.touched[i] >= st.stroke && (st.drawing || fading);
        for (let r = 0; r < Math.ceil(full); r++) block(g, col, l.base - 1 - r, clamp(full - r, 0, 1), g.c.ink, 1);
        block(g, col, l.base + 2, v, g.c.ink2, 1);
        if (!hot) return;
        g.ctx.globalAlpha = 1 - age / FADE;
        for (let r = 0; r < Math.ceil(full); r++) block(g, col, l.base - 1 - r, clamp(full - r, 0, 1), g.c.accent, 1);
        g.ctx.globalAlpha = 1;
      });

      if (st.cursor >= 0 && st.cursor < st.v.length) {
        const col = l.L + st.cursor;
        put(g, col, l.base + 1, "▲", g.c.accent);
        const label = st.v[st.cursor].toFixed(2);
        text(g, clamp(col - 1, l.L, l.L + l.N - label.length), 0, label, g.c.accent);
      }

      const n = st.v.length;
      const min = Math.min(...st.v);
      const max = Math.max(...st.v);
      const mean = st.v.reduce((a, b) => a + b, 0) / n;
      const at = st.cursor >= 0 ? st.v[st.cursor].toFixed(2) : "----";
      say(`n ${n}  min ${min.toFixed(2)}  max ${max.toFixed(2)}  μ ${mean.toFixed(2)}  @ ${at}`);
      return fading;
    },
  });

  const sample = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = grid.current;
    if (!g) return null;
    const l = layout(g);
    const p = local(e);
    return {
      i: clamp(Math.floor((p.x - g.ox) / g.cw) - l.L, 0, l.N - 1),
      v: clamp((g.oy + l.base * g.lh - p.y) / (l.H * g.lh), 0, 1),
    };
  };

  const paint = (e: PointerEvent<HTMLCanvasElement>) => {
    const st = s.current;
    const p = sample(e);
    if (!p) return;
    const now = performance.now();
    const from = st.last ?? p;
    const span = Math.abs(p.i - from.i);
    for (let k = 0; k <= span; k++) {
      const t = span ? k / span : 1;
      const i = from.i + Math.sign(p.i - from.i) * k;
      st.v[i] = from.v + (p.v - from.v) * t;
      st.touched[i] = now;
    }
    st.last = p;
    st.cursor = p.i;
    kick();
  };

  const up = () => {
    const st = s.current;
    if (!st.drawing) return;
    st.drawing = false;
    st.last = null;
    st.released = performance.now();
    kick();
  };

  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const st = s.current;
    const n = st.v.length;
    if (!n) return;
    const c = st.cursor < 0 ? Math.floor(n / 2) : st.cursor;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") st.cursor = clamp(c + (e.key === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? 8 : 1), 0, n - 1);
    else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      st.cursor = c;
      st.v[c] = clamp(st.v[c] + (e.key === "ArrowUp" ? 0.05 : -0.05), 0, 1);
    } else return;
    e.preventDefault();
    kick();
  };

  return (
    <Frame
      n={29}
      name="Draw sparkline"
      hint="draw across · fast strokes fill the gaps"
      formula="▁▂▃▄▅▆▇█[⌊v·8H⌋ mod 8] · v_i = lerp(v_a, v_b, (i−a)/(b−a))"
      readout={<span ref={out}>{"n --  min -.--  max -.--  μ -.--  @ ----"}</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="Sparkline you can draw. Drag across to set values; arrow keys move the cursor and nudge a value."
        style={{ cursor: "crosshair" }}
        onPointerDown={(e) => {
          capture(e);
          s.current.drawing = true;
          s.current.last = null;
          s.current.stroke = performance.now();
          paint(e);
        }}
        onPointerMove={(e) => {
          if (s.current.drawing) paint(e);
          else if (e.pointerType === "mouse") {
            const p = sample(e);
            if (p && p.i !== s.current.cursor) {
              s.current.cursor = p.i;
              kick();
            }
          }
        }}
        onPointerUp={up}
        onPointerCancel={up}
        onPointerLeave={() => {
          if (s.current.drawing) return;
          s.current.cursor = -1;
          kick();
        }}
        onKeyDown={key}
      />
    </Frame>
  );
}
