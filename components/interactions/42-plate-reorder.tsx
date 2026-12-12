"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import Frame from "./Frame";
import {
  atRest,
  band,
  capture,
  clamp,
  f1,
  local,
  plate,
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

const N = 5;
const GAP = 36;
const CX = 150;
const BASE = 236;
const W = 72;
const NAMES = ["SURFACE", "GRID", "TYPE", "ACCENT", "MOTION"];

type S = {
  order: number[];
  z: Spring[];
  lift: Spring[];
  pick: number;
  sel: number;
  y0: number;
  z0: number;
  hist: Sample[];
};

const init = (): S => ({
  order: [0, 1, 2, 3, 4],
  z: Array.from({ length: N }, (_, i) => spring(i * GAP)),
  lift: Array.from({ length: N }, () => spring(0)),
  pick: -1,
  sel: 3,
  y0: 0,
  z0: 0,
  hist: [],
});

function frame({ ctx, dt, c, reduced, out }: Tick, s: S) {
  s.order.forEach((id, slot) => {
    if (id !== s.pick) s.z[id].t = slot * GAP;
  });
  for (let id = 0; id < N; id++) {
    if (id !== s.pick) step(s.z[id], dt, 0.26, id === s.sel ? 0.8 : 1);
    step(s.lift[id], dt, 0.24, 1);
    if (reduced) {
      if (id !== s.pick) settle(s.z[id]);
      settle(s.lift[id]);
    }
  }

  seg(ctx, [CX, 20], [CX, 290], c.lineSoft);
  const draw = [...Array(N).keys()].sort((a, b) => s.z[a].x - s.z[b].x);
  for (const id of draw) {
    const l = s.lift[id].x;
    const cx = CX + l;
    const cy = BASE - s.z[id].x + l / 2;
    const live = id === s.sel;
    plate(ctx, cx, cy, W, 6, c.bg, live && s.pick === id ? c.accent : c.ink3, live ? c.accent : c.line);
  }
  s.order.forEach((id, slot) => {
    const y = BASE - slot * GAP;
    const live = id === s.sel;
    seg(ctx, [CX + W + 56, y], [CX + W + 70, y], live ? c.accent : c.line);
    text(ctx, `${slot}`, CX + W + 48, y, c.ink3, "right");
    text(ctx, `L${id} / ${NAMES[id]}`, CX + W + 76, y, live ? c.accent : c.ink3);
  });
  text(ctx, "ORDER / BOTTOM → TOP", 16, 284, c.ink3);

  const slot = s.order.indexOf(s.sel);
  out(`order ${s.order.join(" ")}  slot ${slot}  z ${f1(s.z[s.sel].x).padStart(5)}`);
  return s.pick >= 0 || !s.z.every((p) => atRest(p)) || !s.lift.every((p) => atRest(p));
}

export default function PlateReorder() {
  const { ref, out, s, kick } = useStage(init, frame);

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (s.pick < 0) return;
    const p = local(e);
    track(s.hist, p.x, p.y, e.timeStamp);
    const z = s.z[s.pick];
    z.x = z.t = band(s.z0 + s.y0 - p.y, 0, (N - 1) * GAP, 60);
    const slot = clamp(Math.round(z.x / GAP), 0, N - 1);
    const from = s.order.indexOf(s.pick);
    if (slot !== from) {
      s.order.splice(from, 1);
      s.order.splice(slot, 0, s.pick);
    }
  };
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = local(e);
    let best = -1;
    let dist = Infinity;
    for (let id = 0; id < N; id++) {
      const d = Math.abs(BASE - s.z[id].x - p.y);
      if (d < dist) {
        dist = d;
        best = id;
      }
    }
    if (dist > GAP) return;
    capture(e);
    s.pick = s.sel = best;
    s.y0 = p.y;
    s.z0 = s.z[best].x;
    s.z[best].v = 0;
    s.lift[best].t = 40;
    s.hist = [];
    track(s.hist, p.x, p.y, e.timeStamp);
    kick();
  };
  const up = () => {
    if (s.pick < 0) return;
    const z = s.z[s.pick];
    z.t = s.order.indexOf(s.pick) * GAP;
    z.v = -velocity(s.hist)[1];
    s.lift[s.pick].t = 0;
    s.pick = -1;
    kick();
  };
  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const slot = s.order.indexOf(s.sel);
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      s.sel = s.order[clamp(slot + (e.key === "ArrowRight" ? 1 : -1), 0, N - 1)];
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      const to = clamp(slot + (e.key === "ArrowUp" ? 1 : -1), 0, N - 1);
      s.order.splice(slot, 1);
      s.order.splice(to, 0, s.sel);
    } else return;
    e.preventDefault();
    kick();
  };

  return (
    <Frame
      n={42}
      name="Plate reorder"
      hint="grab a plate · drag it through the stack"
      formula="slot = round(z / 36) · others spring(ζ 1, r 0.26) · drop spring(ζ 0.8, v₀)"
      readout={<span ref={out}>order 0 1 2 3 4  slot 3  z 108.0</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="Stack of five plates. Drag a plate up or down to reorder; arrow keys select and move."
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
