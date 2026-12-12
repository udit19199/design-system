"use client";

import type { KeyboardEvent } from "react";
import Frame from "./Frame";
import { atRest, capture, f1, plate, seg, settle, spring, step, text, useStage, type Spring, type Tick } from "./iso-kit";

const CX = 170;
const BASE = 250;
const REST = 62;
const SOLID = 12;
const TH = 6;
const KS = [3, 2, 1.2];
const FMAX = (REST - SOLID) * KS[0];
const RATE = FMAX / 1.6;

type S = { g: Spring[]; held: boolean; f: number };

const init = (): S => ({ g: KS.map(() => spring(REST)), held: false, f: 0 });

function coil(ctx: CanvasRenderingContext2D, y0: number, y1: number, stroke: string) {
  const T = Math.PI * 2 * 5;
  ctx.beginPath();
  for (let t = 0; t <= T + 0.01; t += 0.15) {
    const x = CX + 14 * Math.cos(t);
    const y = y0 + ((y1 - y0) * t) / T + 7 * Math.sin(t);
    if (t === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function frame({ ctx, dt, c, reduced, out }: Tick, s: S) {
  if (s.held) s.f = Math.min(FMAX, s.f + RATE * dt);
  else s.f = 0;
  s.g.forEach((g, i) => {
    if (s.held) {
      const t = REST - Math.min(s.f / KS[i], REST - SOLID);
      g.v = (t - g.x) / dt;
      g.x = g.t = t;
    } else {
      g.t = REST;
      step(g, dt, 0.2 * Math.sqrt(KS[0] / KS[i]), 0.42);
      if (g.x < SOLID) {
        g.x = SOLID;
        g.v = Math.abs(g.v) * 0.3;
      }
      if (reduced) settle(g);
    }
  });

  const ys = [BASE];
  s.g.forEach((g, i) => ys.push(ys[i] - TH - g.x));
  seg(ctx, [CX, 24], [CX, 290], c.lineSoft);
  plate(ctx, CX, ys[0], 62, TH, c.bg, c.ink3, null);
  for (let i = 0; i < 3; i++) {
    const solid = s.g[i].x <= SOLID + 0.5;
    coil(ctx, ys[i], ys[i + 1] + TH, solid ? c.accent : c.ink3);
    const top = i === 2;
    plate(ctx, CX, ys[i + 1], top ? 46 : 54, TH, c.bg, top && s.held ? c.accent : c.ink3, top ? c.accent : c.line);
  }

  const py = ys[3] - 4;
  const len = 6 + (s.f / FMAX) * 26;
  ctx.lineWidth *= 2;
  seg(ctx, [CX, py - len], [CX, py], s.f > 0 ? c.accent : c.line);
  seg(ctx, [CX - 5, py - 6], [CX, py], s.f > 0 ? c.accent : c.line);
  seg(ctx, [CX + 5, py - 6], [CX, py], s.f > 0 ? c.accent : c.line);
  ctx.lineWidth /= 2;

  s.g.forEach((g, i) => {
    const y = ys[i] - TH - g.x / 2;
    seg(ctx, [CX + 76, y], [CX + 112, y], c.line);
    text(ctx, `k${i + 1} ${KS[i].toFixed(1)}  x ${f1(REST - g.x)}`, CX + 118, y, c.ink3);
  });
  text(ctx, "PRESS / 3 SPRINGS", 16, 284, c.ink3);

  const xs = s.g.map((g) => REST - g.x);
  const x = xs.reduce((a, b) => a + b, 0);
  const energy = xs.reduce((a, d, i) => a + 0.5 * KS[i] * d * d, 0);
  out(`F ${f1(s.f).padStart(5)}  x ${f1(x).padStart(5)}  E ${String(Math.round(energy)).padStart(5)}`);
  return s.held || !s.g.every((g) => atRest(g));
}

export default function Compress() {
  const { ref, out, s, kick } = useStage(init, frame);
  const press = () => {
    s.held = true;
    kick();
  };
  const release = () => {
    s.held = false;
    kick();
  };
  const key = (e: KeyboardEvent<HTMLCanvasElement>, on: boolean) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    if (on && !e.repeat) press();
    if (!on) release();
  };

  return (
    <Frame
      n={48}
      name="Compress"
      hint="press and hold · let go"
      formula="F = 93.75·t · xᵢ = F/kᵢ · release spring(ζ 0.42, r 0.2·√(k₁/kᵢ))"
      readout={<span ref={out}>F   0.0  x   0.0  E     0</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="Plates stacked on three coil springs. Press and hold, or hold Space, to compress; release to spring back."
        style={{ cursor: "pointer" }}
        onPointerDown={(e) => {
          capture(e);
          press();
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDown={(e) => key(e, true)}
        onKeyUp={(e) => key(e, false)}
        onBlur={release}
      />
    </Frame>
  );
}
