"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import Frame from "./Frame";
import {
  atRest,
  band,
  capture,
  clamp,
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

const CX = 200;
const CY = 146;
const K = 0.92;
const HW = 90;
const HD = 52;
const T = 12;
const R = 30;
const RING = Array.from({ length: 48 }, (_, i) => (i / 48) * Math.PI * 2);
const BOLTS: [number, number][] = [
  [-64, -28],
  [64, -28],
  [64, 28],
  [-64, 28],
];

type S = { m: Spring; zeta: number; held: boolean; moved: boolean; x0: number; m0: number; hist: Sample[] };

const init = (): S => ({ m: spring(0), zeta: 1, held: false, moved: false, x0: 0, m0: 0, hist: [] });

function frame({ ctx, dt, c, reduced, out }: Tick, s: S) {
  if (!s.held || !s.moved) step(s.m, dt, 0.45, s.zeta, 0.003);
  if (reduced && !(s.held && s.moved)) settle(s.m);
  const m = s.m.x;
  const th = (m * Math.PI) / 4;
  const sq = 1 - 0.5 * clamp(m, -0.2, 1.2);
  const e = clamp((m - 0.15) / 0.85, 0, 1);
  const zk = e * e * (3 - 2 * e);
  const cos = Math.cos(th);
  const sin = Math.sin(th);
  const P = (x: number, y: number, z: number): Pt => [
    CX + (x * cos - y * sin) * K,
    CY + (x * sin + y * cos) * K * sq - z * K * zk,
  ];
  const circle = (r: number, z: number, ox = 0, oy = 0) => RING.map((a) => P(ox + r * Math.cos(a), oy + r * Math.sin(a), z));

  const corners: [number, number][] = [
    [-HW, -HD],
    [HW, -HD],
    [HW, HD],
    [-HW, HD],
  ];
  if (zk > 0.01) {
    corners.forEach(([ax, ay], i) => {
      const [bx, by] = corners[(i + 1) % 4];
      const nx = by - ay;
      const ny = -(bx - ax);
      if (nx * sin + ny * cos > 0) poly(ctx, [P(ax, ay, 0), P(bx, by, 0), P(bx, by, T), P(ax, ay, T)], c.bg, c.ink3);
    });
  }
  poly(ctx, corners.map(([x, y]) => P(x, y, T)), c.bg, c.ink);

  seg(ctx, P(-HW - 14, 0, T), P(HW + 14, 0, T), c.lineSoft);
  seg(ctx, P(0, -HD - 14, T), P(0, HD + 14, T), c.lineSoft);
  const hole = circle(R, T);
  poly(ctx, hole, c.dark, null);
  if (zk > 0.01) {
    ctx.save();
    poly(ctx, hole, null, null);
    ctx.clip();
    poly(ctx, circle(R, 0), null, c.line);
    ctx.restore();
  }
  poly(ctx, hole, null, c.accent);
  poly(ctx, circle(7, T), null, c.ink3);
  for (const [bx, by] of BOLTS) poly(ctx, circle(2.4, T, bx, by), c.ink3, null);

  const dims: [Pt, Pt, string][] = [
    [P(-HW, -HD - 10, T), P(HW, -HD - 10, T), `${HW * 2}`],
    [P(HW + 10, -HD, T), P(HW + 10, HD, T), `${HD * 2}`],
  ];
  for (const [a, b, label] of dims) {
    seg(ctx, a, b, c.line);
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    const nx = (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ny = -(b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]);
    text(ctx, label, mx + nx * 10, my + ny * 10, c.ink3, "center");
  }
  const lead = P(R * 0.7, R * 0.7, T);
  seg(ctx, lead, [lead[0] + 40, lead[1] + 46], c.accent);
  text(ctx, "Ø 60", lead[0] + 44, lead[1] + 50, c.accent);
  text(ctx, m > 0.5 ? "ISO VIEW / PLATE 04" : "PLAN VIEW / PLATE 04", 16, 284, c.ink3);
  text(ctx, `T ${(T * zk).toFixed(1)} / 6061`, 384, 284, c.ink3, "right");

  out(`θ ${((th * 180) / Math.PI).toFixed(1).padStart(5)}°  ky ${sq.toFixed(2)}  t ${(T * zk).toFixed(1).padStart(4)}  m ${m.toFixed(2)}`);
  return s.held || !atRest(s.m);
}

export default function PlanToIso() {
  const { ref, out, s, kick } = useStage(init, frame);

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    capture(e);
    const p = local(e);
    s.held = true;
    s.moved = false;
    s.x0 = p.x;
    s.m0 = s.m.x;
    s.hist = [];
    track(s.hist, p.x, p.y, e.timeStamp);
    kick();
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!s.held) return;
    const p = local(e);
    track(s.hist, p.x, p.y, e.timeStamp);
    if (!s.moved && Math.abs(p.x - s.x0) < 6) return;
    if (!s.moved) {
      s.moved = true;
      s.x0 = p.x;
      s.m0 = s.m.x;
    }
    s.m.x = s.m.t = band(s.m0 + (p.x - s.x0) / 160, 0, 1, 0.3);
    s.m.v = 0;
  };
  const up = () => {
    if (!s.held) return;
    s.held = false;
    if (s.moved) {
      const v = velocity(s.hist)[0] / 160;
      s.m.t = clamp(Math.round(s.m.x + project(v, 0.99)), 0, 1);
      s.m.v = v;
      s.zeta = 0.85;
    } else {
      s.m.t = s.m.t > 0.5 ? 0 : 1;
      s.zeta = 1;
    }
    kick();
  };
  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key === " " || e.key === "Enter") s.m.t = s.m.t > 0.5 ? 0 : 1;
    else if (e.key === "ArrowRight") s.m.t = 1;
    else if (e.key === "ArrowLeft") s.m.t = 0;
    else return;
    e.preventDefault();
    s.zeta = 1;
    kick();
  };

  return (
    <Frame
      n={47}
      name="Plan to iso"
      hint="tap to lift into iso · drag sideways to scrub"
      formula="θ = 45°·m · ky = 1 − m/2 · t = T·smoothstep((m − 0.15)/0.85)"
      readout={<span ref={out}>θ   0.0°  ky 1.00  t  0.0  m 0.00</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="A plate in plan view that morphs into isometric. Tap or press Space to toggle; drag sideways to scrub."
        style={{ cursor: "pointer" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      />
    </Frame>
  );
}
