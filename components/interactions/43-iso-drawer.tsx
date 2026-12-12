"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import Frame from "./Frame";
import {
  atRest,
  band,
  box,
  capture,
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
  type Sample,
  type Spring,
  type Tick,
} from "./iso-kit";

const MAX = 90;
const P = iso(150, 122, 1);
const Y0 = 12;
const Y1 = 78;
const Z0 = 30;
const Z1 = 62;

type S = { o: Spring; zeta: number; held: boolean; x0: number; p0: { x: number; y: number }; hist: Sample[] };

const init = (): S => ({ o: spring(0), zeta: 1, held: false, x0: 0, p0: { x: 0, y: 0 }, hist: [] });

const along = (dx: number, dy: number) => (dx + dy / 2) / 1.25;

function frame({ ctx, dt, c, reduced, out }: Tick, s: S) {
  if (!s.held) step(s.o, dt, 0.36, s.zeta);
  if (reduced && !s.held) settle(s.o);
  const o = s.o.x;
  const shown = Math.max(0, o);

  box(ctx, P, 0, 0, 0, 100, 90, 80, c.bg, c.ink3);
  poly(ctx, [P(100, Y0, 6), P(100, Y1, 6), P(100, Y1, 24), P(100, Y0, 24)], null, c.line);
  seg(ctx, P(100, 40, 15), P(100, 50, 15), c.line);
  poly(ctx, [P(100, Y0, Z0), P(100, Y1, Z0), P(100, Y1, Z1), P(100, Y0, Z1)], c.dark, c.line);

  const fx = 100 + shown;
  if (shown > 0.3) {
    poly(ctx, [P(100, Y1, Z0), P(fx, Y1, Z0), P(fx, Y1, Z1), P(100, Y1, Z1)], c.bg, c.ink3);
    poly(ctx, [P(100, Y0, Z1), P(fx, Y0, Z1), P(fx, Y1, Z1), P(100, Y1, Z1)], c.bg, c.ink3);
    const inner = [P(100, Y0 + 4, Z1), P(fx - 4, Y0 + 4, Z1), P(fx - 4, Y1 - 4, Z1), P(100, Y1 - 4, Z1)];
    if (shown > 4) {
      poly(ctx, inner, c.dark, c.line);
      ctx.save();
      ctx.beginPath();
      inner.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.clip();
      for (let lx = 8; lx < 100; lx += 11) {
        for (let ly = Y0 + 9; ly < Y1 - 4; ly += 11) {
          const [x, y] = P(o + lx, ly, Z0 + 4);
          dot(ctx, x, y, 0.9, c.ink3);
        }
      }
      ctx.restore();
    }
  }
  poly(ctx, [P(fx, Y0, Z0), P(fx, Y1, Z0), P(fx, Y1, Z1), P(fx, Y0, Z1)], c.bg, c.ink3);
  ctx.lineWidth *= 2;
  seg(ctx, P(fx, 36, 46), P(fx, 54, 46), c.accent);
  ctx.lineWidth /= 2;

  for (let t = 0; t <= MAX; t += 15) {
    const a = P(100 + t, 100, 0);
    seg(ctx, a, [a[0] - 3, a[1] + 1.5], t === MAX ? c.ink3 : c.line);
  }
  const m = P(100 + Math.min(Math.max(o, -6), MAX + 30), 100, 0);
  dot(ctx, m[0], m[1], 2, c.accent);
  text(ctx, "STOP", P(100 + MAX, 100, 0)[0] - 6, P(100 + MAX, 100, 0)[1] + 12, c.ink3);
  text(ctx, "DRAWER / 02", 16, 284, c.ink3);

  const over = o > MAX ? o - MAX : o < 0 ? o : 0;
  out(`open ${String(Math.round((Math.max(0, Math.min(o, MAX)) / MAX) * 100)).padStart(3)}%  x ${f1(o).padStart(5)}  over ${f1(over).padStart(5)}`);
  return s.held || !atRest(s.o);
}

export default function IsoDrawer() {
  const { ref, out, s, kick } = useStage(init, frame);

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    capture(e);
    const p = local(e);
    s.held = true;
    s.p0 = p;
    s.x0 = s.o.x;
    s.o.v = 0;
    s.hist = [];
    track(s.hist, p.x, p.y, e.timeStamp);
    kick();
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!s.held) return;
    const p = local(e);
    track(s.hist, p.x, p.y, e.timeStamp);
    s.o.x = s.o.t = band(s.x0 + along(p.x - s.p0.x, p.y - s.p0.y), 0, MAX, 70);
  };
  const up = () => {
    if (!s.held) return;
    s.held = false;
    const [vx, vy] = velocity(s.hist);
    const v = along(vx, vy);
    const o = s.o.x;
    s.o.t = o + project(v, 0.99) > MAX / 2 ? MAX : 0;
    s.zeta = o > MAX || o < 0 || Math.abs(v) < 150 ? 1 : 0.8;
    s.o.v = v;
    kick();
  };
  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key === " " || e.key === "Enter") s.o.t = s.o.t === MAX ? 0 : MAX;
    else if (e.key === "ArrowRight" || e.key === "ArrowDown") s.o.t = MAX;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") s.o.t = 0;
    else return;
    e.preventDefault();
    s.zeta = 1;
    kick();
  };

  return (
    <Frame
      n={43}
      name="Iso drawer"
      hint="drag the drawer out · pull past the stop"
      formula="x' = x̂ + 0.55·d·D/(D + 0.55·d) past the stop · snap by x + v·0.99/(1−0.99)"
      readout={<span ref={out}>open   0%  x   0.0  over   0.0</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="Isometric cabinet with a drawer. Drag it out along its runner, or press Space."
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
