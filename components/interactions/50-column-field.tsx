"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import Frame from "./Frame";
import { atRest, box, capture, clamp, f1, iso, local, poly, settle, spring, step, text, useStage, type Spring, type Tick } from "./iso-kit";

const G = 8;
const C = 20;
const W = 16;
const MAXH = 100;
const OX = 200;
const OY = 120;
const P = iso(OX, OY, 1);
const SIGMA = 16;
const RATE = 90;
const ORDER = Array.from({ length: G * G }, (_, k) => k).sort((a, b) => {
  const d = (a % G) + Math.floor(a / G) - (b % G) - Math.floor(b / G);
  return d || a - b;
});

type S = {
  h: Spring[];
  wait: number[];
  held: boolean;
  bx: number;
  by: number;
  cursor: number;
  hover: boolean;
  lastDown: number;
  lx: number;
  ly: number;
};

const init = (): S => ({
  h: Array.from({ length: G * G }, () => spring(0)),
  wait: Array.from({ length: G * G }, () => -1),
  held: false,
  bx: 0,
  by: 0,
  cursor: 27,
  hover: false,
  lastDown: -1e9,
  lx: 0,
  ly: 0,
});

const cellCenter = (k: number) => [(k % G) * C + W / 2, Math.floor(k / G) * C + W / 2];
const weight = (k: number, x: number, y: number) => {
  const [cx, cy] = cellCenter(k);
  return Math.exp(-((cx - x) ** 2 + (cy - y) ** 2) / (2 * SIGMA * SIGMA));
};

function frame({ ctx, dt, c, reduced, out }: Tick, s: S) {
  s.h.forEach((h, k) => {
    if (s.held) h.t = Math.min(MAXH, h.t + RATE * dt * weight(k, s.bx, s.by));
    if (s.wait[k] >= 0) {
      s.wait[k] -= dt;
      if (s.wait[k] < 0 || reduced) {
        s.wait[k] = -1;
        h.t = 0;
      }
    }
    step(h, dt, 0.3, 0.5);
    if (h.x < 0) h.x = 0;
    if (reduced) settle(h);
  });

  for (const k of ORDER) {
    const x = (k % G) * C;
    const y = Math.floor(k / G) * C;
    const h = s.h[k].x;
    const live = (s.held && weight(k, s.bx, s.by) > 0.45) || (k === s.cursor && (s.hover || !s.held));
    if (h < 0.4) poly(ctx, [P(x, y, 0), P(x + W, y, 0), P(x + W, y + W, 0), P(x, y + W, 0)], null, live ? c.accent : c.line);
    else box(ctx, P, x, y, 0, W, W, h, c.bg, c.ink3, live ? c.accent : c.ink);
  }
  text(ctx, "FIELD / 08 × 08", 16, 284, c.ink3);

  let raised = 0;
  let max = 0;
  let sum = 0;
  for (const h of s.h) {
    if (h.t > 0.5) raised++;
    max = Math.max(max, h.x);
    sum += h.x;
  }
  out(`raised ${String(raised).padStart(2)}/64  max ${f1(max).padStart(5)}  Σh ${String(Math.round(sum)).padStart(5)}`);
  return s.held || s.wait.some((w) => w >= 0) || !s.h.every((h) => atRest(h));
}

export default function ColumnField() {
  const { ref, out, s, kick } = useStage(init, frame);

  const aim = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = local(e);
    const a = p.x - OX;
    const b = 2 * (p.y - OY);
    s.bx = (a + b) / 2;
    s.by = (b - a) / 2;
    const i = Math.floor(s.bx / C);
    const j = Math.floor(s.by / C);
    s.hover = i >= 0 && i < G && j >= 0 && j < G;
    if (s.hover) s.cursor = j * G + i;
    return p;
  };
  const ripple = (from: number) => {
    const [fx, fy] = cellCenter(from);
    s.h.forEach((_, k) => {
      const [cx, cy] = cellCenter(k);
      s.wait[k] = Math.sqrt(Math.hypot(cx - fx, cy - fy)) * 0.028;
    });
  };
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    capture(e);
    const p = aim(e);
    if (e.timeStamp - s.lastDown < 320 && Math.hypot(p.x - s.lx, p.y - s.ly) < 14) {
      ripple(s.cursor);
      s.lastDown = -1e9;
    } else {
      s.held = true;
      s.lastDown = e.timeStamp;
      s.lx = p.x;
      s.ly = p.y;
      s.wait.fill(-1);
    }
    kick();
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    aim(e);
    kick();
  };
  const up = () => {
    s.held = false;
    kick();
  };
  const leave = () => {
    s.hover = false;
    kick();
  };
  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const i = s.cursor % G;
    const j = Math.floor(s.cursor / G);
    if (e.key === "ArrowRight") s.cursor = j * G + clamp(i + 1, 0, G - 1);
    else if (e.key === "ArrowLeft") s.cursor = j * G + clamp(i - 1, 0, G - 1);
    else if (e.key === "ArrowDown") s.cursor = clamp(j + 1, 0, G - 1) * G + i;
    else if (e.key === "ArrowUp") s.cursor = clamp(j - 1, 0, G - 1) * G + i;
    else if (e.key === " " || e.key === "Enter") {
      const [cx, cy] = cellCenter(s.cursor);
      s.h.forEach((h, k) => (h.t = Math.min(MAXH, h.t + 16 * weight(k, cx, cy))));
    } else if (e.key === "Escape" || e.key === "Backspace") ripple(s.cursor);
    else return;
    e.preventDefault();
    kick();
  };

  return (
    <Frame
      n={50}
      name="Column field"
      hint="hold to raise · drag to paint · double-tap to flatten"
      formula="ḣ = 90·e^(−d²/2σ²), σ 16 · column spring(ζ 0.5, r 0.3) · flatten delay ∝ √d"
      readout={<span ref={out}>raised  0/64  max   0.0  Σh     0</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="Isometric 8 by 8 grid. Press and hold to raise columns, drag to paint, double-tap or Escape to flatten. Arrow keys and Space raise from the keyboard."
        style={{ cursor: "crosshair" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onPointerLeave={leave}
        onKeyDown={key}
      />
    </Frame>
  );
}
