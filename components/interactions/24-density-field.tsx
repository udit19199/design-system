"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useRef } from "react";
import Frame from "./Frame";
import { capture, clamp, cx, cy, local, put, seeded, useGrid, useReadout, type Grid } from "./c-grid";

const RAMP = " .:-=+*#%@";
const SIGMA = 24;
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

type State = {
  base: Float32Array;
  heat: Float32Array;
  next: Float32Array;
  p: { x: number; y: number } | null;
  pressed: boolean;
  peak: number;
};

export default function DensityField() {
  const [out, say] = useReadout();
  const s = useRef<State>({
    base: new Float32Array(0),
    heat: new Float32Array(0),
    next: new Float32Array(0),
    p: null,
    pressed: false,
    peak: 0,
  });

  const deposit = (g: Grid, x: number, y: number, amount: number) => {
    const st = s.current;
    const c0 = Math.floor((x - g.ox) / g.cw);
    const r0 = Math.floor((y - g.oy) / g.lh);
    const rc = Math.ceil((SIGMA * 3) / g.cw);
    const rr = Math.ceil((SIGMA * 3) / g.lh);
    for (let r = Math.max(0, r0 - rr); r <= Math.min(g.rows - 1, r0 + rr); r++) {
      for (let c = Math.max(0, c0 - rc); c <= Math.min(g.cols - 1, c0 + rc); c++) {
        const dx = cx(g, c) - x;
        const dy = cy(g, r) - y;
        st.heat[r * g.cols + c] += amount * Math.exp(-(dx * dx + dy * dy) / (2 * SIGMA * SIGMA));
      }
    }
  };

  const { ref, grid, kick } = useGrid({
    lead: 1.2,
    setup: (g) => {
      const st = s.current;
      const n = g.cols * g.rows;
      const rand = seeded(24);
      const a = rand() * 6;
      const b = rand() * 6;
      st.base = new Float32Array(n);
      st.heat = new Float32Array(n);
      st.next = new Float32Array(n);
      for (let r = 0; r < g.rows; r++) {
        for (let c = 0; c < g.cols; c++) {
          const wave = (Math.sin(c * 0.19 + a) * Math.sin(r * 0.47 + b) + Math.sin((c + r * 2) * 0.11 + a * b) + 2) / 4;
          st.base[r * g.cols + c] = 0.04 + wave * 0.26;
        }
      }
    },
    frame: (g, dt) => {
      const st = s.current;
      const { cols, rows } = g;
      if (st.pressed && st.p) deposit(g, st.p.x, st.p.y, dt * 1.4);
      if (!g.reduced) {
        const keep = Math.exp(-dt * 1.4);
        const mix = Math.min(1, dt * 9);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const i = r * cols + c;
            const h = st.heat[i];
            const avg =
              ((c > 0 ? st.heat[i - 1] : h) +
                (c < cols - 1 ? st.heat[i + 1] : h) +
                (r > 0 ? st.heat[i - cols] : h) +
                (r < rows - 1 ? st.heat[i + cols] : h)) /
              4;
            st.next[i] = (h + (avg - h) * mix * 0.5) * keep;
          }
        }
        [st.heat, st.next] = [st.next, st.heat];
      }

      let peak = 0;
      let hot = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const h = st.heat[i];
          const v = clamp(st.base[i] + h, 0, 0.999);
          peak = Math.max(peak, h);
          if (v > 0.5) hot++;
          const ch = RAMP[Math.floor(v * RAMP.length)];
          put(g, c, r, ch, v > 0.72 ? g.c.accent : v > 0.36 ? g.c.ink : g.c.ink3);
        }
      }
      st.peak = peak;
      const at = st.p ? `x ${String(clamp(Math.floor((st.p.x - g.ox) / g.cw), 0, cols - 1)).padStart(2, "0")} y ${String(clamp(Math.floor((st.p.y - g.oy) / g.lh), 0, rows - 1)).padStart(2, "0")}` : "x -- y --";
      say(`${at}  peak ${clamp(peak, 0, 9.99).toFixed(2)}  hot ${String(hot).padStart(4)}`);
      if (peak < 0.004 && !st.pressed) {
        st.heat.fill(0);
        return false;
      }
      return !g.reduced || st.pressed;
    },
  });

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = grid.current;
    if (!g) return;
    const st = s.current;
    const p = local(e);
    if (st.p) {
      const dx = p.x - st.p.x;
      const dy = p.y - st.p.y;
      const d = Math.hypot(dx, dy);
      const n = Math.max(1, Math.ceil(d / 6));
      for (let k = 1; k <= n; k++) deposit(g, st.p.x + (dx * k) / n, st.p.y + (dy * k) / n, Math.min(d, 80) * 0.006);
    }
    st.p = p;
    kick();
  };

  const leave = () => {
    const st = s.current;
    st.pressed = false;
    st.p = null;
    if (grid.current?.reduced) st.heat.fill(0);
    kick();
  };

  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const g = grid.current;
    const dir = ARROWS[e.key];
    if (!g || !dir) return;
    e.preventDefault();
    const st = s.current;
    const p = st.p ?? { x: g.w / 2, y: g.h / 2 };
    st.p = { x: clamp(p.x + dir[0] * g.cw * 2, 0, g.w), y: clamp(p.y + dir[1] * g.lh, 0, g.h) };
    deposit(g, st.p.x, st.p.y, 0.35);
    kick();
  };

  return (
    <Frame
      n={24}
      name="Density field"
      hint="move to heat · hold to burn in"
      formula={`ρ = ρ₀ + Σ e^(−d²/2σ²) → "${RAMP}"`}
      readout={<span ref={out}>{"x -- y --  peak 0.00  hot    0"}</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="Character density field. Move the pointer or use arrow keys to heat it; hold to burn in."
        onPointerDown={(e) => {
          capture(e);
          s.current.pressed = true;
          move(e);
        }}
        onPointerMove={move}
        onPointerUp={() => {
          s.current.pressed = false;
          kick();
        }}
        onPointerCancel={leave}
        onPointerLeave={leave}
        onKeyDown={key}
      />
    </Frame>
  );
}
