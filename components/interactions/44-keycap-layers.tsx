"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import Frame from "./Frame";
import {
  atRest,
  band,
  capture,
  clamp,
  dot,
  local,
  project,
  seg,
  settle,
  slab,
  spring,
  step,
  text,
  track,
  useStage,
  velocity,
  type Sample,
  type Spring,
  type Tick,
} from "./iso-kit";

const CX = 150;
const BASE = 236;
const E = 22;
const L = 6;
const STEP_PX = 42;

type Layer = { name: string; z: number; wb: number; wt: number; h: number; inner?: boolean };

const LAYERS: Layer[] = [
  { name: "PCB", z: 0, wb: 78, wt: 78, h: 4 },
  { name: "PLATE", z: 8, wb: 70, wt: 70, h: 3 },
  { name: "HOUSING LO", z: 11, wb: 34, wt: 34, h: 12 },
  { name: "SPRING", z: 13, wb: 10, wt: 10, h: 16, inner: true },
  { name: "HOUSING HI", z: 23, wb: 34, wt: 28, h: 10 },
  { name: "STEM", z: 26, wb: 7, wt: 7, h: 12, inner: true },
  { name: "CAP", z: 30, wb: 46, wt: 34, h: 22 },
];

type S = { s: Spring; held: boolean; x0: number; s0: number; hist: Sample[] };

const init = (): S => ({ s: spring(0), held: false, x0: 0, s0: 0, hist: [] });

const opened = (s: number, j: number) => clamp(s - (L - j), 0, 1);

function frame({ ctx, dt, c, reduced, out }: Tick, st: S) {
  if (!st.held) step(st.s, dt, 0.3, 0.8, 0.004);
  if (reduced && !st.held) settle(st.s);
  const s = st.s.x;
  const focus = L - clamp(Math.round(s) - 1, 0, L - 1);

  let lift = 0;
  const zs = LAYERS.map((ly, i) => {
    if (i > 0) lift += E * opened(s, i);
    return ly.z + lift;
  });

  seg(ctx, [CX, 24], [CX, BASE + 20], c.lineSoft);
  LAYERS.forEach((ly, i) => {
    const cy = BASE - zs[i];
    const live = i === focus;
    const stroke = live ? c.accent : c.ink3;
    if (ly.inner) {
      const a = Math.max(opened(s, i), i < L ? opened(s, i + 1) : 0);
      if (a < 0.02) return;
      ctx.globalAlpha = a;
    }
    if (ly.name === "SPRING") {
      ctx.beginPath();
      const T = Math.PI * 2 * 4.5;
      for (let t = 0; t <= T; t += 0.2) {
        const x = CX + 12 * Math.cos(t);
        const y = cy - (ly.h * t) / T + 6 * Math.sin(t);
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = stroke;
      ctx.stroke();
    } else {
      slab(ctx, CX, cy, ly.wb, ly.wt, ly.h, c.bg, stroke);
      const ty = cy - ly.h;
      if (ly.name === "PCB") {
        for (const [dx, dy] of [[-40, 0], [40, 0], [0, -20], [0, 20], [-20, -10], [20, 10]]) dot(ctx, CX + dx, ty + dy, 1.1, c.ink3);
      } else if (ly.name === "PLATE") {
        slab(ctx, CX, ty + 0.01, 24, 24, 0.01, c.dark, c.line);
      } else if (ly.name === "CAP") {
        ctx.beginPath();
        ctx.ellipse(CX, ty, 20, 10, 0, 0, Math.PI * 2);
        ctx.strokeStyle = live ? c.accent : c.line;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  });

  let ly0 = Infinity;
  LAYERS.forEach((ly, i) => {
    const y = BASE - zs[i] - ly.h / 2;
    const at = (ly0 = Math.min(y, ly0 - 13));
    const live = i === focus;
    const col = live ? c.accent : c.line;
    seg(ctx, [CX + ly.wb + 8, y], [CX + 100, at], col);
    seg(ctx, [CX + 100, at], [CX + 112, at], col);
    text(ctx, `${i} ${ly.name}`, CX + 118, at, live ? c.accent : c.ink3);
  });

  const x0 = 24;
  for (let k = 0; k <= L; k++) seg(ctx, [x0 + k * 14, 280], [x0 + k * 14, k % 3 ? 286 : 288], c.ink3);
  dot(ctx, x0 + clamp(s, -0.5, L + 0.5) * 14, 274, 2, c.accent);

  out(`layer ${focus} ${LAYERS[focus].name.padEnd(10)}  s ${s.toFixed(2).padStart(5)}  lift ${lift.toFixed(1).padStart(5)}`);
  return st.held || !atRest(st.s);
}

export default function KeycapLayers() {
  const { ref, out, s, kick } = useStage(init, frame);

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    capture(e);
    const p = local(e);
    s.held = true;
    s.x0 = p.x;
    s.s0 = s.s.x;
    s.s.v = 0;
    s.hist = [];
    track(s.hist, p.x, p.y, e.timeStamp);
    kick();
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!s.held) return;
    const p = local(e);
    track(s.hist, p.x, p.y, e.timeStamp);
    s.s.x = s.s.t = band(s.s0 + (p.x - s.x0) / STEP_PX, 0, L, 1.2);
  };
  const up = () => {
    if (!s.held) return;
    s.held = false;
    const v = velocity(s.hist)[0] / STEP_PX;
    s.s.t = clamp(Math.round(s.s.x + project(v, 0.99)), 0, L);
    s.s.v = v;
    kick();
  };
  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") s.s.t = clamp(s.s.t + 1, 0, L);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") s.s.t = clamp(s.s.t - 1, 0, L);
    else if (e.key === "Home") s.s.t = 0;
    else if (e.key === "End") s.s.t = L;
    else return;
    e.preventDefault();
    kick();
  };

  return (
    <Frame
      n={44}
      name="Keycap layers"
      hint="scrub sideways to peel · flick to skip layers"
      formula="gapⱼ = 22·clamp(s − (6 − j), 0, 1) · s → round(s + v·0.99/0.01)"
      readout={<span ref={out}>layer 6 CAP         s  0.00  lift   0.0</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="Exploded keycap. Drag sideways or use arrow keys to peel its seven layers."
        style={{ cursor: "ew-resize" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      />
    </Frame>
  );
}
