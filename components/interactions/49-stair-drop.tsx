"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import Frame from "./Frame";
import {
  box,
  capture,
  clamp,
  dot,
  f1,
  iso,
  local,
  poly,
  text,
  track,
  useStage,
  velocity,
  type Sample,
  type Tick,
} from "./iso-kit";

const S = 30;
const R = 18;
const D = 60;
const N = 6;
const FX = N * S + 40;
const BR = 6;
const G = 1400;
const E = 0.42;
const OX = 120;
const OY = 134;
const P = iso(OX, OY, 1);
const Y = D / 2;

type St = {
  x: number;
  z: number;
  vx: number;
  vz: number;
  held: boolean;
  rest: boolean;
  bounces: number;
  trail: [number, number][];
  dx: number;
  dz: number;
  hist: Sample[];
};

const ground = (x: number) => (x < N * S ? (N - Math.floor(Math.max(0, x) / S)) * R : 0);

const init = (): St => ({
  x: 14,
  z: N * R + BR,
  vx: 0,
  vz: 0,
  held: false,
  rest: true,
  bounces: 0,
  trail: [],
  dx: 0,
  dz: 0,
  hist: [],
});

function sim(s: St, h: number) {
  s.vz -= G * h;
  let nx = s.x + s.vx * h;
  let nz = s.z + s.vz * h;
  if (nx < BR || nx > FX - BR) {
    nx = clamp(nx, BR, FX - BR);
    s.vx = -s.vx * E;
  }
  if (s.vx < 0 && ground(nx - BR * 0.6) > nz - BR + 0.5) {
    nx = s.x;
    s.vx = -s.vx * E;
  }
  const g = ground(nx);
  if (nz - BR <= g) {
    nz = g + BR;
    if (s.vz < -60) {
      s.vz = -s.vz * E;
      s.bounces++;
    } else s.vz = 0;
    if (s.vz === 0) s.vx *= Math.exp(-1.1 * h);
  }
  s.x = nx;
  s.z = nz;
  if (s.vz === 0 && Math.abs(s.vx) < 3 && s.z - BR <= ground(s.x) + 0.01) {
    s.vx = 0;
    s.rest = true;
  }
}

function frame({ ctx, dt, c, reduced, out }: Tick, s: St) {
  if (!s.held && !s.rest) {
    if (reduced) for (let i = 0; i < 4000 && !s.rest; i++) sim(s, 1 / 240);
    else for (let i = 0; i < 4; i++) if (!s.rest) sim(s, dt / 4);
  }
  if (!s.rest || s.held) {
    s.trail.push([s.x, s.z]);
    if (s.trail.length > 28) s.trail.shift();
  } else if (s.trail.length) s.trail.shift();

  poly(ctx, [P(N * S, 0, 0), P(FX, 0, 0), P(FX, D, 0), P(N * S, D, 0)], c.bg, c.line);
  for (let k = 0; k < N; k++) box(ctx, P, k * S, 0, 0, S, D, (N - k) * R, c.bg, c.ink3);
  box(ctx, P, FX, 0, 0, 4, D, 10, c.bg, c.ink3);

  s.trail.forEach(([x, z], i) => {
    const [px, py] = P(x, Y, z);
    dot(ctx, px, py, 0.6 + (i / s.trail.length) * 0.8, c.ink3);
  });
  const [gx, gy] = P(s.x, Y, ground(s.x));
  ctx.beginPath();
  ctx.ellipse(gx, gy, BR, BR / 2, 0, 0, Math.PI * 2);
  ctx.strokeStyle = c.line;
  ctx.stroke();
  const [bx, by] = P(s.x, Y, s.z);
  dot(ctx, bx, by, BR, c.accent);

  text(ctx, "STAIRS / 06 × 18", 16, 284, c.ink3);
  const v = Math.hypot(s.vx, s.vz);
  out(`x ${f1(s.x).padStart(5)}  z ${f1(s.z - BR).padStart(5)}  v ${f1(v).padStart(6)}  bounces ${String(s.bounces).padStart(2)}`);
  return s.held || !s.rest || s.trail.length > 0;
}

export default function StairDrop() {
  const { ref, out, s, kick } = useStage(init, frame);

  const toWorld = (p: { x: number; y: number }) => {
    const x = p.x - OX + Y;
    return { x, z: OY + (x + Y) / 2 - p.y };
  };
  const place = (p: { x: number; y: number }) => {
    const w = toWorld(p);
    s.x = clamp(w.x + s.dx, BR, FX - BR);
    s.z = clamp(w.z + s.dz, ground(s.x) + BR, 150);
  };
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    capture(e);
    const p = local(e);
    const [bx, by] = P(s.x, Y, s.z);
    const w = toWorld(p);
    const near = Math.hypot(p.x - bx, p.y - by) < 26;
    s.dx = near ? s.x - w.x : 0;
    s.dz = near ? s.z - w.z : 0;
    s.held = true;
    s.rest = false;
    s.bounces = 0;
    s.vx = s.vz = 0;
    s.hist = [];
    track(s.hist, p.x, p.y, e.timeStamp);
    place(p);
    kick();
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!s.held) return;
    const p = local(e);
    track(s.hist, p.x, p.y, e.timeStamp);
    place(p);
  };
  const up = () => {
    if (!s.held) return;
    s.held = false;
    const [vsx, vsy] = velocity(s.hist);
    s.vx = clamp(vsx, -900, 900);
    s.vz = clamp(vsx / 2 - vsy, -900, 900);
    s.rest = false;
    kick();
  };
  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    Object.assign(s, { x: 10, z: N * R + BR + 40, vx: 70, vz: 0, rest: false, bounces: 0 });
    kick();
  };

  return (
    <Frame
      n={49}
      name="Stair drop"
      hint="grab the dot · throw it down the stairs"
      formula="z̈ = −1400 · on impact v_z ← −0.42·v_z · rolling v_x ← v_x·e^(−1.1t)"
      readout={<span ref={out}>x  14.0  z 108.0  v    0.0  bounces  0</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="Isometric stairs with a ball. Drag and throw the ball, or press Space to drop it from the top."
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
