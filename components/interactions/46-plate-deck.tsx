"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import Frame from "./Frame";
import {
  atRest,
  band,
  capture,
  clamp,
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

const N = 9;
const SP = 44;
const OX = 200;
const OY = 150;
const LIFT = 26;

type S = { p: Spring; zeta: number; held: boolean; p0: number; a0: { x: number; y: number }; hist: Sample[] };

const init = (): S => ({ p: spring(4), zeta: 1, held: false, p0: 4, a0: { x: 0, y: 0 }, hist: [] });

const along = (dx: number, dy: number) => (dx + dy / 2) / 1.25;
const pad = (n: number) => String(n).padStart(2, "0");

function frame({ ctx, dt, c, reduced, out }: Tick, s: S) {
  if (!s.held) step(s.p, dt, 0.42, s.zeta, 0.004);
  if (reduced && !s.held) settle(s.p);
  const p = s.p.x;
  const near = clamp(Math.round(p), 0, N - 1);

  seg(ctx, [OX - 200, OY - 100 + 24], [OX + 200, OY + 100 + 24], c.lineSoft);
  for (let i = 0; i < N; i++) {
    const d = i - p;
    if (Math.abs(d) > 4.6) continue;
    const x = d * SP;
    const k = Math.max(0, 1 - Math.abs(d));
    const z = LIFT * k * k * (3 - 2 * k);
    const cx = OX + x;
    const cy = OY + x / 2 - z;
    ctx.globalAlpha = clamp(1 - (Math.abs(d) - 1) / 3.6, 0, 1);
    seg(ctx, [cx, OY + x / 2 + 24], [cx, cy + 24], c.line);
    plate(ctx, cx, cy, 36, 5, c.bg, i === near ? c.ink : c.ink3, i === near ? c.accent : c.line, i === near && s.held ? c.accent : undefined);
    text(ctx, pad(i + 1), cx, OY + x / 2 + 34, i === near ? c.accent : c.ink3, "center");
  }
  ctx.globalAlpha = 1;
  text(ctx, "DECK / 09", 16, 284, c.ink3);

  out(`plate ${pad(near + 1)}/${pad(N)}  p ${p.toFixed(2)}  v ${s.p.v.toFixed(2).padStart(6)}/s  → ${pad(Math.round(s.p.t) + 1)}`);
  return s.held || !atRest(s.p);
}

export default function PlateDeck() {
  const { ref, out, s, kick } = useStage(init, frame);

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    capture(e);
    const a = local(e);
    s.held = true;
    s.a0 = a;
    s.p0 = s.p.x;
    s.p.v = 0;
    s.hist = [];
    track(s.hist, a.x, a.y, e.timeStamp);
    kick();
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!s.held) return;
    const a = local(e);
    track(s.hist, a.x, a.y, e.timeStamp);
    const prev = s.p.x;
    s.p.x = s.p.t = band(s.p0 - along(a.x - s.a0.x, a.y - s.a0.y) / SP, 0, N - 1, 1.4);
    s.p.v = (s.p.x - prev) * 60;
  };
  const up = () => {
    if (!s.held) return;
    s.held = false;
    const [vx, vy] = velocity(s.hist);
    const v = -along(vx, vy) / SP;
    s.p.t = clamp(Math.round(s.p.x + project(v)), 0, N - 1);
    s.zeta = Math.abs(v) > 1.5 ? 0.8 : 1;
    s.p.v = v;
    kick();
  };
  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") s.p.t = clamp(Math.round(s.p.t) + 1, 0, N - 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") s.p.t = clamp(Math.round(s.p.t) - 1, 0, N - 1);
    else return;
    e.preventDefault();
    s.zeta = 1;
    kick();
  };

  return (
    <Frame
      n={46}
      name="Plate deck"
      hint="drag along the rail · fling to spin through"
      formula="p* = round(p + v·0.998/(1−0.998)/1000) · lift = 26·smoothstep(1−|i−p|)"
      readout={<span ref={out}>plate 05/09  p 4.00  v   0.00/s  → 05</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="A row of nine isometric plates on a rail. Drag or fling along it; arrow keys step one plate."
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
