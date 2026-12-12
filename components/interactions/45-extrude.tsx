"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import Frame from "./Frame";
import {
  atRest,
  band,
  capture,
  clamp,
  dot,
  f1,
  iso,
  local,
  poly,
  project,
  seg,
  settle,
  spring,
  step,
  text,
  track,
  useStage,
  velocity,
  type Pt,
  type Sample,
  type Spring,
  type Tick,
} from "./iso-kit";

const MAX = 120;
const GRID = 8;
const P = iso(205, 178, 1);
const SHAPE: Pt[] = [
  [0, 0],
  [80, 0],
  [80, 40],
  [40, 40],
  [40, 90],
  [0, 90],
];
const AREA =
  Math.abs(SHAPE.reduce((a, [x, y], i) => {
    const [nx, ny] = SHAPE[(i + 1) % SHAPE.length];
    return a + x * ny - nx * y;
  }, 0)) / 2;
const WALLS = SHAPE.map((a, i) => [a, SHAPE[(i + 1) % SHAPE.length]] as const)
  .filter(([a, b]) => b[1] - a[1] - (b[0] - a[0]) > 0)
  .sort(([a, b], [c, d]) => a[0] + a[1] + b[0] + b[1] - (c[0] + c[1] + d[0] + d[1]));
const RX = P(0, 90, 0)[0] - 26;
const RY = P(0, 90, 0)[1];

type S = { h: Spring; held: boolean; y0: number; h0: number; hist: Sample[] };

const init = (): S => ({ h: spring(32), held: false, y0: 0, h0: 0, hist: [] });

function frame({ ctx, dt, c, reduced, out }: Tick, s: S) {
  if (!s.held) step(s.h, dt, 0.3, 0.8);
  if (reduced && !s.held) settle(s.h);
  const h = Math.max(0, s.h.x);

  for (let x = -30; x <= 120; x += 10) {
    for (let y = -30; y <= 120; y += 10) {
      const [px, py] = P(x, y, 0);
      dot(ctx, px, py, 0.7, c.line);
    }
  }
  poly(ctx, SHAPE.map(([x, y]) => P(x, y, 0)), c.bg, c.line);

  for (const [a, b] of WALLS) {
    poly(ctx, [P(a[0], a[1], 0), P(b[0], b[1], 0), P(b[0], b[1], h), P(a[0], a[1], h)], c.bg, c.ink3);
    for (let z = GRID; z < h - 0.5; z += GRID) seg(ctx, P(a[0], a[1], z), P(b[0], b[1], z), c.lineSoft);
  }
  poly(ctx, SHAPE.map(([x, y]) => P(x, y, h)), c.bg, s.held ? c.accent : c.ink);

  seg(ctx, [RX, RY], [RX, RY - MAX], c.line);
  for (let z = 0; z <= MAX; z += GRID) seg(ctx, [RX - (z % 40 ? 3 : 6), RY - z], [RX, RY - z], c.ink3);
  const top = P(0, 90, h);
  seg(ctx, [RX + 4, top[1]], [top[0] - 4, top[1]], c.line);
  dot(ctx, RX, RY - clamp(s.h.x, -12, MAX + 24), 2, c.accent);
  text(ctx, f1(h), RX - 10, RY - clamp(s.h.x, -12, MAX + 24), c.accent, "right");
  text(ctx, `A ${AREA}`, P(80, 0, 0)[0] + 10, P(80, 0, 0)[1], c.ink3);
  text(ctx, "EXTRUDE / L-PLAN", 16, 284, c.ink3);

  const [, vy] = velocity(s.hist);
  out(`h ${f1(h).padStart(5)}  layers ${String(Math.floor(h / GRID + 1e-6)).padStart(2)}  V ${String(Math.round(AREA * h)).padStart(6)}  v ${f1(s.held ? -vy : s.h.v).padStart(6)}`);
  return s.held || !atRest(s.h);
}

export default function Extrude() {
  const { ref, out, s, kick } = useStage(init, frame);

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    capture(e);
    const p = local(e);
    s.held = true;
    s.y0 = p.y;
    s.h0 = s.h.x;
    s.h.v = 0;
    s.hist = [];
    track(s.hist, p.x, p.y, e.timeStamp);
    kick();
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!s.held) return;
    const p = local(e);
    track(s.hist, p.x, p.y, e.timeStamp);
    s.h.x = s.h.t = band(s.h0 + s.y0 - p.y, 0, MAX, 60);
  };
  const up = () => {
    if (!s.held) return;
    s.held = false;
    const v = -velocity(s.hist)[1];
    s.h.t = clamp(Math.round((s.h.x + project(v, 0.99)) / GRID) * GRID, 0, MAX);
    s.h.v = v;
    kick();
  };
  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key === "ArrowUp" || e.key === "ArrowRight") s.h.t = clamp(s.h.t + GRID, 0, MAX);
    else if (e.key === "ArrowDown" || e.key === "ArrowLeft") s.h.t = clamp(s.h.t - GRID, 0, MAX);
    else return;
    e.preventDefault();
    kick();
  };

  return (
    <Frame
      n={45}
      name="Extrude"
      hint="drag up to extrude · flick to throw it"
      formula="V = A·h · h → 8·round((h + v·0.99/0.01) / 8)"
      readout={<span ref={out}>h  32.0  layers  4  V 166400  v    0.0</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="L-shaped plan extruded in isometric. Drag up or down, or use arrow keys, to change its height."
        style={{ cursor: "ns-resize" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      />
    </Frame>
  );
}
