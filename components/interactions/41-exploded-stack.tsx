"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import Frame from "./Frame";
import {
  atRest,
  band,
  capture,
  f1,
  local,
  plate,
  project,
  seg,
  settle,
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

const N = 6;
const CX = 170;
const BASE = 232;
const SHUT = 12 * (N - 1);
const OPEN = 34 * (N - 1);
const NAMES = ["SURFACE", "GRID", "TYPE", "ACCENT", "MOTION", "SIGNAL"];

type S = { z: Spring[]; held: boolean; y0: number; z0: number; hist: Sample[] };

const init = (): S => ({
  z: Array.from({ length: N }, (_, i) => spring((SHUT * i) / (N - 1))),
  held: false,
  y0: 0,
  z0: 0,
  hist: [],
});

function frame({ ctx, dt, c, reduced, out }: Tick, s: S) {
  const top = s.z[N - 1];
  if (!s.held) step(top, dt, 0.42, 0.78);
  if (reduced && !s.held) settle(top);
  for (let i = 1; i < N - 1; i++) {
    const p = s.z[i];
    p.t = (top.x * i) / (N - 1);
    step(p, dt, 0.1 + 0.055 * (N - 1 - i) ** 1.2, 0.8);
    if (reduced) settle(p);
  }

  seg(ctx, [CX, 30], [CX, 284], c.lineSoft);
  for (let i = 0; i < N; i++) {
    const cy = BASE - s.z[i].x;
    const live = i === N - 1;
    plate(ctx, CX, cy, 84, 6, c.bg, live && s.held ? c.accent : c.ink3, live ? c.accent : c.line);
  }
  for (let i = 0; i < N; i++) {
    const cy = BASE - s.z[i].x;
    const live = i === N - 1;
    seg(ctx, [CX + 92, cy], [CX + 112, cy], live ? c.accent : c.line);
    text(ctx, `L${i} / ${NAMES[i]}`, CX + 118, cy, live ? c.accent : c.ink3);
    if (i > 0) {
      const g = s.z[i].x - s.z[i - 1].x;
      text(ctx, f1(g), CX - 102, cy + g / 2, c.ink3, "right");
      seg(ctx, [CX - 96, cy], [CX - 96, cy + g], c.line);
    }
  }
  text(ctx, "STACK / 06", 16, 284, c.ink3);

  const gap = top.x / (N - 1);
  const [, vy] = velocity(s.hist);
  out(`gap ${f1(gap).padStart(5)}  top ${f1(top.x).padStart(5)}  v ${f1(s.held ? -vy : top.v).padStart(7)}`);
  return s.held || !s.z.every((p) => atRest(p));
}

export default function ExplodedStack() {
  const { ref, out, s, kick } = useStage(init, frame);
  const top = s.z[N - 1];

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    capture(e);
    const p = local(e);
    s.held = true;
    s.y0 = p.y;
    s.z0 = top.x;
    s.hist = [];
    track(s.hist, p.x, p.y, e.timeStamp);
    top.v = 0;
    kick();
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!s.held) return;
    const p = local(e);
    track(s.hist, p.x, p.y, e.timeStamp);
    top.x = top.t = band(s.z0 + s.y0 - p.y, SHUT, OPEN, 120);
  };
  const up = () => {
    if (!s.held) return;
    s.held = false;
    const v = -velocity(s.hist)[1];
    const end = top.x + project(v, 0.99);
    top.t = end > (SHUT + OPEN) / 2 ? OPEN : SHUT;
    top.v = v;
    kick();
  };
  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key === " " || e.key === "Enter") top.t = top.t === OPEN ? SHUT : OPEN;
    else if (e.key === "ArrowUp") top.t = OPEN;
    else if (e.key === "ArrowDown") top.t = SHUT;
    else return;
    e.preventDefault();
    kick();
  };

  return (
    <Frame
      n={41}
      name="Exploded stack"
      hint="pull up to explode · fling to commit"
      formula="zᵢ = z_top·i/(n−1) · spring(ζ 0.8, r 0.10 + 0.055·(n−1−i)^1.2)"
      readout={<span ref={out}>gap  12.0  top  60.0  v     0.0</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="Isometric plate stack. Drag up to explode it, or press Space."
        style={{ cursor: "grab" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      />
    </Frame>
  );
}
