"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useRef } from "react";
import Frame from "./Frame";
import { capture, cx, cy, local, put, useGrid, useReadout, type Grid } from "./c-grid";

const C = 240;
const DAMP = 1.1;
const STEP = 1 / 120;

type State = {
  u: Float32Array;
  prev: Float32Array;
  next: Float32Array;
  drops: number;
  t: number;
  last: { x: number; y: number } | null;
  pressed: boolean;
  acc: number;
};

function simulate(g: Grid, st: State, steps: number) {
  const { cols, rows } = g;
  const kx = (C * STEP) ** 2 / (g.cw * g.cw);
  const ky = (C * STEP) ** 2 / (g.lh * g.lh);
  const keep = DAMP * STEP;
  for (let n = 0; n < steps; n++) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const u = st.u[i];
        const lapX = (c > 0 ? st.u[i - 1] : 0) + (c < cols - 1 ? st.u[i + 1] : 0) - 2 * u;
        const lapY = (r > 0 ? st.u[i - cols] : 0) + (r < rows - 1 ? st.u[i + cols] : 0) - 2 * u;
        st.next[i] = 2 * u - st.prev[i] + kx * lapX + ky * lapY - keep * (u - st.prev[i]);
      }
    }
    [st.prev, st.u, st.next] = [st.u, st.next, st.prev];
  }
}

function glyph(g: Grid, v: number): [string, string] {
  if (v >= 0.45) return ["@", g.c.accent];
  if (v >= 0.25) return ["*", g.c.ink];
  if (v >= 0.12) return ["+", g.c.ink];
  if (v >= 0.05) return [":", g.c.ink2];
  if (v > -0.05) return ["·", g.c.line];
  if (v > -0.15) return [".", g.c.ink3];
  return [" ", g.c.ink3];
}

export default function CharRipple() {
  const [out, say] = useReadout();
  const s = useRef<State>({
    u: new Float32Array(0),
    prev: new Float32Array(0),
    next: new Float32Array(0),
    drops: 0,
    t: 0,
    last: null,
    pressed: false,
    acc: 0,
  });

  const drop = (g: Grid, x: number, y: number, amp: number) => {
    const st = s.current;
    const sig = g.cw * 1.4;
    const c0 = Math.floor((x - g.ox) / g.cw);
    const r0 = Math.floor((y - g.oy) / g.lh);
    for (let r = Math.max(0, r0 - 2); r <= Math.min(g.rows - 1, r0 + 2); r++) {
      for (let c = Math.max(0, c0 - 6); c <= Math.min(g.cols - 1, c0 + 6); c++) {
        const dx = cx(g, c) - x;
        const dy = cy(g, r) - y;
        const add = amp * Math.exp(-(dx * dx + dy * dy) / (2 * sig * sig));
        st.u[r * g.cols + c] += add;
        st.prev[r * g.cols + c] += add;
      }
    }
    st.t = 0;
  };

  const { ref, grid, kick } = useGrid({
    lead: 1.2,
    setup: (g) => {
      const st = s.current;
      const n = g.cols * g.rows;
      st.u = new Float32Array(n);
      st.prev = new Float32Array(n);
      st.next = new Float32Array(n);
    },
    frame: (g, dt) => {
      const st = s.current;
      if (!g.reduced) {
        st.acc += dt;
        const steps = Math.min(6, Math.floor(st.acc / STEP));
        st.acc -= steps * STEP;
        simulate(g, st, steps);
        st.t += dt;
      }
      let peak = 0;
      let vel = 0;
      let energy = 0;
      for (let r = 0; r < g.rows; r++) {
        for (let c = 0; c < g.cols; c++) {
          const i = r * g.cols + c;
          const v = st.u[i];
          peak = Math.max(peak, Math.abs(v));
          vel = Math.max(vel, Math.abs(v - st.prev[i]));
          energy += v * v;
          const [ch, color] = glyph(g, v);
          put(g, c, r, ch, color);
        }
      }
      const E = energy / (g.cols * g.rows);
      const settled = g.reduced || (peak < 0.01 && vel < 0.004 && !st.pressed);
      if (settled && !g.reduced) {
        st.u.fill(0);
        st.prev.fill(0);
      }
      say(`drops ${String(st.drops).padStart(3)}  E ${E.toFixed(4)}  peak ${peak.toFixed(2)}  t ${st.t.toFixed(2)}s`);
      return !settled;
    },
  });

  const at = (g: Grid, x: number, y: number, amp: number) => {
    drop(g, x, y, amp);
    if (g.reduced) {
      const st = s.current;
      st.u.fill(0);
      st.prev.fill(0);
      drop(g, x, y, amp);
      simulate(g, st, 36);
    }
    kick();
  };

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = grid.current;
    if (!g) return;
    capture(e);
    const st = s.current;
    const p = local(e);
    st.pressed = true;
    st.last = p;
    st.drops++;
    at(g, p.x, p.y, 1.2);
  };

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = grid.current;
    const st = s.current;
    if (!g || !st.pressed || !st.last) return;
    const p = local(e);
    const d = Math.hypot(p.x - st.last.x, p.y - st.last.y);
    if (d < 12) return;
    const n = Math.floor(d / 12);
    for (let k = 1; k <= n; k++) {
      drop(g, st.last.x + ((p.x - st.last.x) * k) / n, st.last.y + ((p.y - st.last.y) * k) / n, 0.3);
    }
    st.last = p;
    kick();
  };

  const up = () => {
    s.current.pressed = false;
    s.current.last = null;
    kick();
  };

  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const g = grid.current;
    if (!g || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    const st = s.current;
    st.drops++;
    const r = ((st.drops * 0.618034) % 1) * 0.6 + 0.2;
    const q = ((st.drops * 0.414214) % 1) * 0.6 + 0.2;
    at(g, g.w * r, g.h * q, 1.2);
  };

  return (
    <Frame
      n={30}
      name="Char ripple"
      hint="tap to drop · drag to wake"
      formula="ü = c²∇²u − γu̇ · c 240px/s · γ 1.1"
      readout={<span ref={out}>{"drops   0  E 0.0000  peak 0.00  t 0.00s"}</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="Character water surface. Tap to drop, drag to leave a wake, or press Enter to drop at a spot."
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      />
    </Frame>
  );
}
