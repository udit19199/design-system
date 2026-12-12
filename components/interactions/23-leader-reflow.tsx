"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useRef } from "react";
import Frame from "./Frame";
import {
  band,
  capture,
  clamp,
  local,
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

const ENTRIES: [string, number][] = [
  ["Detent knob", 4],
  ["Gauge", 9],
  ["ASCII index", 14],
  ["Module field", 21],
  ["Iso stack", 27],
  ["Nested radii", 33],
  ["Type lab", 40],
  ["Kitchen sink", 46],
  ["Influences", 52],
  ["Tactile layer", 61],
  ["Specimen", 68],
  ["Decisions", 104],
];
const GAP = 3;
const LEFT = 2;
const MIN = 9;
const FLOW = spring(0.3, 0);

type State = { w: Spring; held: boolean; w0: number; x0: number; pos: { x: Spring; y: Spring }[] };

const maxW = (g: Grid) => g.cols - LEFT * 2;

const place = (g: Grid, W: number) => {
  const ncol = Math.max(1, Math.floor((g.cols - LEFT * 2 + GAP) / (W + GAP)));
  const per = Math.ceil(ENTRIES.length / ncol);
  return {
    ncol,
    at: ENTRIES.map((_, i) => ({ x: LEFT + Math.floor(i / per) * (W + GAP), y: 3 + (i % per) })),
  };
};

export default function LeaderReflow() {
  const [out, say] = useReadout();
  const s = useRef<State>({
    w: { x: 26, v: 0 },
    held: false,
    w0: 0,
    x0: 0,
    pos: ENTRIES.map(() => ({ x: { x: 0, v: 0 }, y: { x: 0, v: 0 } })),
  });

  const { ref, grid, kick } = useGrid({
    lead: 1.35,
    setup: (g) => {
      const st = s.current;
      st.w.x = clamp(st.w.x, MIN, maxW(g));
      const { at } = place(g, Math.round(st.w.x));
      st.pos.forEach((p, i) => {
        p.x.x = at[i].x;
        p.y.x = at[i].y;
      });
    },
    frame: (g, dt) => {
      const st = s.current;
      let moving = st.held;
      const hi = maxW(g);
      if (!st.held) {
        const to = clamp(Math.round(st.w.x), MIN, hi);
        if (g.reduced) st.w = { x: to, v: 0 };
        stepSpring(st.w, to, FLOW, dt);
        if (!settle(st.w, to, 0.01)) moving = true;
      }
      const W = clamp(Math.round(st.w.x), 4, g.cols - LEFT);
      const { ncol, at } = place(g, clamp(W, MIN, hi));

      let dots = 0;
      let cut = 0;
      st.pos.forEach((p, i) => {
        if (g.reduced) {
          p.x = { x: at[i].x, v: 0 };
          p.y = { x: at[i].y, v: 0 };
        }
        stepSpring(p.x, at[i].x, FLOW, dt);
        stepSpring(p.y, at[i].y, FLOW, dt);
        if (!settle(p.x, at[i].x, 0.02) || !settle(p.y, at[i].y, 0.02)) moving = true;
        const x = Math.round(p.x.x);
        const y = Math.round(p.y.x);
        const [name, pp] = ENTRIES[i];
        const page = String(pp);
        const room = W - page.length - 2;
        let label = name;
        if (name.length > room) {
          label = room > 1 ? name.slice(0, room - 1) + "…" : "";
          cut++;
        }
        text(g, x, y, label, g.c.ink);
        for (let c = x + label.length + 1; c < x + W - page.length - 1; c++) {
          if (c % 2 === 0) {
            put(g, c, y, ".", g.c.ink3);
            dots++;
          }
        }
        text(g, x + W - page.length, y, page, g.c.ink2);
      });

      text(g, LEFT, 1, "INDEX", g.c.ink3);
      const per = Math.ceil(ENTRIES.length / ncol);
      const edge = LEFT + W;
      for (let r = 2; r < 3 + per + 1; r++) put(g, edge, r, r === 2 || r === 3 + per ? "+" : "|", g.c.accent);
      const tag = `◀ ${W} ▶`;
      text(g, edge - Math.floor(tag.length / 2), 1, tag, st.held ? g.c.accent : g.c.ink3);

      say(`W ${String(W).padStart(2)}  cols ${ncol}  dots ${String(dots).padStart(3)}  cut ${String(cut).padStart(2)}`);
      return moving;
    },
  });

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    capture(e);
    const st = s.current;
    st.held = true;
    st.w0 = st.w.x;
    st.x0 = local(e).x;
    st.w.v = 0;
    kick();
  };

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = grid.current;
    const st = s.current;
    if (!g || !st.held) return;
    st.w.x = band(st.w0 + (local(e).x - st.x0) / g.cw, MIN, maxW(g), 6);
    kick();
  };

  const up = () => {
    s.current.held = false;
    kick();
  };

  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const g = grid.current;
    if (!g || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    const st = s.current;
    const W = clamp(Math.round(st.w.x) + (e.key === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? 4 : 1), MIN, maxW(g));
    st.w = { x: W, v: 0 };
    const { at } = place(g, W);
    st.pos.forEach((p, i) => {
      p.x = { x: at[i].x, v: 0 };
      p.y = { x: at[i].y, v: 0 };
    });
    kick();
  };

  return (
    <Frame
      n={23}
      name="Leader reflow"
      hint="drag sideways to resize the column"
      formula="dots = W − |name| − |pp| − 2 · n = ⌊(C+g)/(W+g)⌋"
      readout={<span ref={out}>{"W 26  cols 1  dots   0  cut  0"}</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="Dot leader index. Drag left or right, or use arrow keys, to change the column width."
        style={{ cursor: "ew-resize" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      />
    </Frame>
  );
}
