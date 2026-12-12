"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useRef } from "react";
import Frame from "./Frame";
import {
  Track,
  band,
  capture,
  clamp,
  cx,
  cy,
  local,
  num,
  put,
  settle,
  spring,
  stepSpring,
  text,
  useGrid,
  useReadout,
  type Grid,
  type Spring,
} from "./c-grid";

const EDGES = ["top", "right", "bottom", "left"] as const;
const RING = spring(0.28, 0.86);
const LABEL = "[ PLUCK ]";

type Box = { L: number; T: number; W: number; H: number };
type State = {
  amp: Spring[];
  u: number[];
  rel: number[];
  grab: number;
  off: number;
  peak: number;
  last: number;
  scope: number[];
  track: Track;
};

const box = (g: Grid): Box => {
  const W = clamp(g.cols - 10, 20, 40);
  const H = clamp(g.rows - 6, 6, 10);
  return { L: Math.floor((g.cols - W) / 2), T: Math.floor((g.rows - H) / 2), W, H };
};

const shape = (t: number, u: number, rel: number) => {
  const tri = t < u ? t / u : (1 - t) / (1 - u);
  const m = rel > 0 ? 1 - Math.exp(-rel * 7) : 0;
  return tri * (1 - m) + Math.sin(Math.PI * t) * m;
};

const outward = (g: Grid, b: Box, e: number, x: number, y: number) =>
  e === 0 ? cy(g, b.T) - y : e === 1 ? x - cx(g, b.L + b.W) : e === 2 ? y - cy(g, b.T + b.H) : cx(g, b.L) - x;

export default function PluckedBox() {
  const [out, say] = useReadout();
  const s = useRef<State>({
    amp: EDGES.map(() => ({ x: 0, v: 0 })),
    u: [0.5, 0.5, 0.5, 0.5],
    rel: [0, 0, 0, 0],
    grab: -1,
    off: 0,
    peak: 0,
    last: 0,
    scope: [],
    track: new Track(),
  });

  const { ref, grid, kick } = useGrid({
    frame: (g, dt) => {
      const st = s.current;
      const b = box(g);
      let moving = st.grab >= 0;
      for (let e = 0; e < 4; e++) {
        if (e === st.grab) continue;
        const a = st.amp[e];
        if (a.x === 0 && a.v === 0) continue;
        if (g.reduced) {
          a.x = 0;
          a.v = 0;
          continue;
        }
        st.rel[e] += dt;
        stepSpring(a, 0, RING, dt);
        if (!settle(a, 0, 0.05)) moving = true;
      }

      const disp = (e: number, t: number) => st.amp[e].x * shape(t, st.u[e], e === st.grab ? 0 : st.rel[e]);
      const live = (e: number) => e === st.grab || Math.abs(st.amp[e].x) > 0.5;

      const yTop = cy(g, b.T);
      const yBot = cy(g, b.T + b.H);
      const labelAt = b.L + Math.floor((b.W - LABEL.length) / 2);
      for (const e of [0, 2]) {
        const color = live(e) ? g.c.accent : g.c.ink3;
        const rowsAt: number[] = [];
        for (let i = 0; i <= b.W; i++) {
          const d = disp(e, i / b.W);
          const y = e === 0 ? yTop - d : yBot + d;
          rowsAt.push((y - g.oy) / g.lh - 0.5);
        }
        for (let i = 1; i < b.W; i++) {
          if (e === 0 && i >= labelAt - b.L - 1 && i <= labelAt - b.L + LABEL.length) continue;
          if (i % 2) continue;
          const rf = rowsAt[i];
          const r = Math.round(rf);
          const f = rf - r;
          const slope = (rowsAt[i + 1] - rowsAt[i - 1]) / 2;
          const ch = slope > 0.45 ? "\\" : slope < -0.45 ? "/" : f < -0.2 ? "¯" : f > 0.2 ? "_" : "-";
          put(g, b.L + i, r, ch, color);
        }
        if (e === 0) {
          const mid = Math.round(rowsAt[Math.round(b.W / 2)]);
          text(g, labelAt, mid, LABEL, g.c.ink);
        }
      }

      const xL = cx(g, b.L);
      const xR = cx(g, b.L + b.W);
      for (const e of [1, 3]) {
        const color = live(e) ? g.c.accent : g.c.ink3;
        const colsAt: number[] = [];
        for (let j = 0; j <= b.H; j++) {
          const d = disp(e, j / b.H);
          const x = e === 1 ? xR + d : xL - d;
          colsAt.push((x - g.ox) / g.cw - 0.5);
        }
        for (let j = 1; j < b.H; j++) {
          const slope = (colsAt[j + 1] - colsAt[j - 1]) / 2;
          const ch = slope > 0.6 ? "\\" : slope < -0.6 ? "/" : "|";
          put(g, Math.round(colsAt[j]), b.T + j, ch, color);
        }
      }

      for (const [c, r] of [
        [b.L, b.T],
        [b.L + b.W, b.T],
        [b.L, b.T + b.H],
        [b.L + b.W, b.T + b.H],
      ]) {
        put(g, c, r, "+", g.c.ink);
      }

      const active = st.grab >= 0 ? st.grab : st.last;
      const a = st.amp[active].x;
      st.peak = Math.max(st.peak, Math.abs(a));
      const span = b.W - 6;
      if (moving) {
        st.scope.push(a);
        if (st.scope.length > span) st.scope.shift();
      }
      const half = Math.max(1, Math.floor(b.H / 2) - 2);
      const midRow = b.T + Math.round(b.H / 2);
      const scale = Math.max(st.peak, 1);
      for (let i = 0; i < span; i++) put(g, b.L + 3 + i, midRow, "·", g.c.line);
      st.scope.forEach((v, i) => {
        const r = midRow - Math.round((v / scale) * half);
        const newest = i === st.scope.length - 1;
        put(g, b.L + 3 + span - st.scope.length + i, r, newest ? "●" : "·", newest ? g.c.accent : g.c.ink2);
      });

      say(
        `${EDGES[active].padEnd(6)} A ${num(a, 1, 6)}px  u ${st.u[active].toFixed(2)}  peak ${num(st.peak, 1, 5)}px`,
      );
      return moving;
    },
  });

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = grid.current;
    if (!g) return;
    capture(e);
    const st = s.current;
    const b = box(g);
    const p = local(e);
    const dist = [
      Math.abs(p.y - cy(g, b.T)),
      Math.abs(p.x - cx(g, b.L + b.W)),
      Math.abs(p.y - cy(g, b.T + b.H)),
      Math.abs(p.x - cx(g, b.L)),
    ];
    const edge = dist.indexOf(Math.min(...dist));
    const along =
      edge % 2 === 0 ? (p.x - cx(g, b.L)) / (b.W * g.cw) : (p.y - cy(g, b.T)) / (b.H * g.lh);
    st.u[edge] = clamp(along, 0.12, 0.88);
    st.rel[edge] = 0;
    st.grab = edge;
    st.last = edge;
    st.off = outward(g, b, edge, p.x, p.y) - st.amp[edge].x;
    st.amp[edge].v = 0;
    st.peak = Math.abs(st.amp[edge].x);
    st.scope = [];
    st.track.reset();
    st.track.push(p.x, p.y);
    kick();
  };

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = grid.current;
    const st = s.current;
    if (!g || st.grab < 0) return;
    const b = box(g);
    const p = local(e);
    st.track.push(p.x, p.y);
    const room = st.grab % 2 === 0 ? (b.T - 0.5) * g.lh : (b.L - 1) * g.cw;
    const inward = (st.grab % 2 === 0 ? b.H / 2 - 1 : b.W / 2 - 4) * (st.grab % 2 === 0 ? g.lh : g.cw);
    st.amp[st.grab].x = band(outward(g, b, st.grab, p.x, p.y) - st.off, -inward, room, 60);
    kick();
  };

  const up = () => {
    const st = s.current;
    if (st.grab < 0) return;
    const v = st.track.velocity();
    const sign = [-v.y, v.x, v.y, -v.x][st.grab];
    st.amp[st.grab].v = sign;
    st.rel[st.grab] = 0.0001;
    st.grab = -1;
    kick();
  };

  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const edge = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].indexOf(e.key);
    const g = grid.current;
    if (edge < 0 || !g) return;
    e.preventDefault();
    const st = s.current;
    st.u[edge] = 0.5;
    st.rel[edge] = 0.0001;
    st.amp[edge] = { x: (edge % 2 === 0 ? 2.5 * g.lh : 5 * g.cw), v: 0 };
    st.last = edge;
    st.peak = st.amp[edge].x;
    st.scope = [];
    kick();
  };

  return (
    <Frame
      n={21}
      name="Plucked box"
      hint="pull an edge · let go"
      formula="y(s,t) = A·e^(−ζωt)·cos ωt · tri(s,u) → sin πs"
      readout={<span ref={out}>{"top    A    0.0px  u 0.50  peak   0.0px"}</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="ASCII box with elastic edges. Drag an edge or press an arrow key to pluck it."
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      />
    </Frame>
  );
}
