"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useEffect, useRef } from "react";
import Frame from "./Frame";
import {
  Track,
  band,
  block,
  capture,
  clamp,
  local,
  put,
  seeded,
  settle,
  spring,
  stepSpring,
  text,
  useGrid,
  useReadout,
  type Grid,
  type Spring,
} from "./c-grid";

const MODULES = ["ix.render", "grid.fit", "spring", "io.watch", "font.load", "raf", "ptr.cap", "ds.check"];
const SNAP = spring(0.3, 0);

type Line = { time: string; level: string; mod: string; msg: string };
type State = {
  head: number;
  nextAt: number;
  s: Spring;
  held: boolean;
  y0: number;
  s0: number;
  coast: boolean;
  recent: number[];
  track: Track;
};

const pad = (n: number, w: number) => String(n).padStart(w, "0");

function line(i: number): Line {
  const r = seeded(i * 2654435761 + 27);
  const ms = 9 * 3600000 + 41 * 60000 + i * 370 + Math.floor(r() * 200);
  const time = `${pad(Math.floor(ms / 3600000), 2)}:${pad(Math.floor(ms / 60000) % 60, 2)}:${pad(Math.floor(ms / 1000) % 60, 2)}.${pad(ms % 1000, 3)}`;
  const roll = r();
  const level = roll < 0.02 ? "ERROR" : roll < 0.1 ? "WARN" : roll < 0.22 ? "DEBUG" : "INFO";
  const mod = MODULES[Math.floor(r() * MODULES.length)];
  const n = Math.floor(r() * 9000) + 100;
  const msgs = [
    `frame ${n} ${(r() * 4 + 0.4).toFixed(1)}ms`,
    `settled after ${Math.floor(r() * 40) + 3} steps`,
    `resize ${Math.floor(r() * 300) + 300}x${Math.floor(r() * 200) + 220}`,
    `capture pointer ${n % 64}`,
    `cells ${Math.floor(r() * 2000) + 600} drawn`,
    `dpr ${[1, 1.5, 2, 3][n % 4]} ok`,
  ];
  return { time, level, mod, msg: msgs[Math.floor(r() * msgs.length)] };
}

const gap = (i: number) => 140 + seeded(i * 7919 + 3)() * 560;
const viewRows = (g: Grid) => g.rows - 2;
const maxBack = (g: Grid, head: number) => Math.max(0, head - viewRows(g));

export default function LogTail() {
  const [out, say] = useReadout();
  const s = useRef<State>({
    head: 120,
    nextAt: 0,
    s: { x: 0, v: 0 },
    held: false,
    y0: 0,
    s0: 0,
    coast: false,
    recent: [],
    track: new Track(),
  });
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const { ref, grid, kick } = useGrid({
    frame: (g, dt, now) => {
      const st = s.current;
      if (!st.nextAt) st.nextAt = now + gap(st.head);
      let added = 0;
      while (now >= st.nextAt && added < 50) {
        st.head++;
        added++;
        st.recent.push(st.nextAt);
        st.nextAt += gap(st.head);
      }
      if (now >= st.nextAt) st.nextAt = now + gap(st.head);
      st.recent = st.recent.filter((t) => now - t < 10000);
      if (st.held || st.s.x > 0.001) {
        st.s.x += added;
        st.s0 += added;
      }

      const hi = maxBack(g, st.head);
      let moving = st.held;
      if (!st.held) {
        const sp = st.s;
        if (st.coast && !g.reduced) {
          sp.x += sp.v * dt;
          sp.v *= Math.exp(-dt * 3.5);
          if (sp.x < 0 || sp.x > hi || Math.abs(sp.v) < 2) st.coast = false;
          moving = true;
        } else {
          const to = clamp(sp.x < 0.75 ? 0 : Math.round(sp.x), 0, hi);
          if (g.reduced) {
            sp.x = to;
            sp.v = 0;
          }
          stepSpring(sp, to, SNAP, dt);
          if (!settle(sp, to, 0.01)) moving = true;
        }
      }

      const vr = viewRows(g);
      const back = Math.round(st.s.x);
      const bottom = st.head - 1 - back;
      const tailing = back <= 0 && !st.held;
      const width = g.cols - 3;
      for (let k = 0; k < vr; k++) {
        const i = bottom - (vr - 1 - k);
        if (i < 0 || i >= st.head) continue;
        const l = line(i);
        const newest = i === st.head - 1 && tailing;
        const lvl = l.level.padEnd(5);
        const body = `${l.mod.padEnd(10)}${l.msg}`;
        text(g, 1, k, l.time, newest ? g.c.accent : g.c.ink3);
        text(g, 14, k, lvl, l.level === "WARN" || l.level === "ERROR" ? g.c.ink : g.c.ink3);
        text(g, 20, k, body.slice(0, Math.max(0, width - 20)), newest ? g.c.ink : g.c.ink2);
      }

      const col = g.cols - 1;
      const thumb = Math.max(1, Math.round((vr * vr) / st.head));
      const frac = hi ? clamp(1 - st.s.x / hi, 0, 1) : 1;
      const at = Math.round(frac * (vr - thumb));
      for (let k = 0; k < vr; k++) {
        if (k >= at && k < at + thumb) block(g, col, k, 1, st.held ? g.c.accent : g.c.ink2, 2);
        else put(g, col, k, "|", g.c.line);
      }

      const status = tailing ? "-- TAIL --" : `-- ${Math.max(0, back)} behind · pull down to the end to follow --`;
      for (let c = 0; c < g.cols; c++) put(g, c, vr, "-", g.c.lineSoft);
      text(g, 1, vr + 1, status.slice(0, g.cols - 2), tailing ? g.c.ink3 : g.c.accent);
      if (tailing) put(g, 12, vr + 1, "●", g.c.accent);

      say(
        `line ${String(bottom + 1).padStart(4)}/${String(st.head).padStart(4)}  −${String(Math.max(0, back)).padEnd(4)} ${(st.recent.length / 10).toFixed(1)} l/s  ${tailing ? "tail " : "scrub"}`,
      );

      window.clearTimeout(timer.current);
      if (!moving) timer.current = window.setTimeout(kick, Math.max(16, st.nextAt - now));
      return moving;
    },
  });

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    capture(e);
    const st = s.current;
    const p = local(e);
    st.held = true;
    st.coast = false;
    st.y0 = p.y;
    st.s0 = st.s.x;
    st.s.v = 0;
    st.track.reset();
    st.track.push(p.x, p.y);
    kick();
  };

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = grid.current;
    const st = s.current;
    if (!g || !st.held) return;
    const p = local(e);
    st.track.push(p.x, p.y);
    st.s.x = band(st.s0 + (p.y - st.y0) / g.lh, 0, maxBack(g, st.head), 4);
    kick();
  };

  const up = () => {
    const g = grid.current;
    const st = s.current;
    if (!st.held || !g) return;
    st.held = false;
    st.s.v = st.track.velocity().y / g.lh;
    st.coast = Math.abs(st.s.v) > 4 && st.s.x >= 0 && st.s.x <= maxBack(g, st.head);
    if (!st.coast) st.s.v = 0;
    kick();
  };

  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const g = grid.current;
    if (!g) return;
    const st = s.current;
    const page = viewRows(g) - 1;
    const step: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: page, PageDown: -page };
    if (e.key === "End") st.s = { x: 0, v: 0 };
    else if (e.key === "Home") st.s = { x: maxBack(g, st.head), v: 0 };
    else if (step[e.key]) st.s = { x: clamp(Math.round(st.s.x) + step[e.key], 0, maxBack(g, st.head)), v: 0 };
    else return;
    e.preventDefault();
    st.coast = false;
    kick();
  };

  return (
    <Frame
      n={27}
      name="Log tail"
      hint="drag to scrub · fling · pull to the end to follow"
      formula="s ← s + v·dt, v ← v·e^(−3.5dt) · row = round(s)"
      readout={<span ref={out}>{"line  120/ 120  −0    0.0 l/s  tail "}</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="Streaming log. Drag or use arrow keys and Page Up or Down to scrub back; End returns to the live tail."
        style={{ cursor: "ns-resize" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      />
    </Frame>
  );
}
