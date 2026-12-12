"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useEffect, useRef } from "react";
import Frame from "./Frame";
import {
  Track,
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

const DEMO = "the quick brown fox jumps over the lazy dog. pack my box with five dozen liquor jugs. ";
const RETURN = spring(0.34, 0.15);
const SNAP = spring(0.25, 0);
const FEED = spring(0.22, 0);

type State = {
  lines: string[][];
  ln: number;
  car: Spring;
  carTo: number;
  feed: Spring;
  last: { ln: number; col: number } | null;
  bell: number;
  keys: number[];
  demo: number;
  press: { x: number; car: number; drag: boolean; repeated: boolean } | null;
  track: Track;
};

const lineLength = (g: Grid) => clamp(g.cols - 12, 24, 52);
const headCol = (g: Grid) => Math.floor(g.cols * 0.6);
const baseRow = (g: Grid) => g.rows - 5;

export default function Typewriter() {
  const [out, say] = useReadout();
  const s = useRef<State>({
    lines: [[]],
    ln: 0,
    car: { x: 0, v: 0 },
    carTo: 0,
    feed: { x: 0, v: 0 },
    last: null,
    bell: 0,
    keys: [],
    demo: 0,
    press: null,
    track: new Track(),
  });
  const timer = useRef(0);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      window.clearInterval(timer.current);
    },
    [],
  );

  const { ref, grid, kick } = useGrid({
    frame: (g, dt, now) => {
      const st = s.current;
      const L = lineLength(g);
      const H = headCol(g);
      const R0 = baseRow(g);
      let moving = false;
      if (!st.press?.drag) {
        if (g.reduced) st.car = { x: st.carTo, v: 0 };
        stepSpring(st.car, st.carTo, st.carTo === 0 && st.car.x > 1 ? RETURN : SNAP, dt);
        if (!settle(st.car, st.carTo, 0.01)) moving = true;
      }
      if (g.reduced) st.feed = { x: st.ln, v: 0 };
      stepSpring(st.feed, st.ln, FEED, dt);
      if (!settle(st.feed, st.ln, 0.01)) moving = true;

      const shift = H - Math.round(st.car.x);
      for (let r = 0; r <= R0; r++) {
        put(g, shift - 2, r, "|", g.c.line);
        put(g, shift + L + 1, r, "|", g.c.line);
      }
      for (let k = Math.max(0, st.ln - R0 - 1); k <= st.ln; k++) {
        const row = R0 - Math.round(st.feed.x - k);
        const line = st.lines[k];
        for (let j = 0; j < line.length; j++) {
          const hot = st.last && st.last.ln === k && st.last.col === j;
          put(g, shift + j, row, line[j], hot ? g.c.accent : k === st.ln ? g.c.ink : g.c.ink2);
        }
      }
      for (let c = 0; c < g.cols; c++) put(g, c, R0 + 1, "=", g.c.line);
      put(g, H, R0 + 1, "▲", g.c.accent);
      for (let j = 0; j <= L; j++) {
        put(g, shift + j, R0 + 2, j % 10 === 0 ? "|" : j % 5 === 0 ? ":" : ".", g.c.ink3);
        if (j % 10 === 0) text(g, shift + j, R0 + 3, String(j), g.c.ink3);
      }
      if (now < st.bell) {
        text(g, g.cols - 10, 1, "[ BELL ]", g.c.accent);
        moving = true;
      }
      st.keys = st.keys.filter((t) => now - t < 10000);
      const col = clamp(Math.round(st.carTo), 0, L);
      say(
        `col ${String(col).padStart(2)}/${L}  line ${String(st.ln + 1).padStart(2, "0")}  cpm ${String(st.keys.length * 6).padStart(3)}`,
      );
      return moving;
    },
  });

  const feedLine = (animate: boolean) => {
    const st = s.current;
    st.lines.push([]);
    if (st.lines.length > 60) {
      st.lines.shift();
      if (st.last) st.last.ln--;
      st.feed.x--;
    } else st.ln++;
    if (!animate) st.feed = { x: st.ln, v: 0 };
  };

  const strike = (ch: string) => {
    const g = grid.current;
    if (!g) return;
    const st = s.current;
    const L = lineLength(g);
    const col = Math.round(st.carTo);
    const line = st.lines[st.ln];
    while (line.length < col) line.push(" ");
    if (ch !== " " || line[col] === undefined) line[col] = ch;
    st.last = { ln: st.ln, col };
    st.keys.push(performance.now());
    if (col < L) st.carTo = col + 1;
    st.car = { x: st.carTo, v: 0 };
    if (col + 1 === L - 6 || col === L) st.bell = performance.now() + 600;
    kick();
  };

  const nextDemo = () => {
    const st = s.current;
    const g = grid.current;
    if (g && Math.round(st.carTo) >= lineLength(g)) {
      returnCarriage(false);
      return;
    }
    strike(DEMO[st.demo % DEMO.length]);
    st.demo++;
  };

  const returnCarriage = (animate: boolean) => {
    const st = s.current;
    st.carTo = 0;
    if (!animate) st.car = { x: 0, v: 0 };
    feedLine(animate);
    kick();
  };

  const stopTimer = () => {
    window.clearTimeout(timer.current);
    window.clearInterval(timer.current);
  };

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    capture(e);
    const st = s.current;
    const p = local(e);
    st.press = { x: p.x, car: st.car.x, drag: false, repeated: false };
    st.track.reset();
    st.track.push(p.x, p.y);
    stopTimer();
    timer.current = window.setTimeout(() => {
      if (!st.press || st.press.drag) return;
      st.press.repeated = true;
      nextDemo();
      timer.current = window.setInterval(nextDemo, 60);
    }, 400);
  };

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = grid.current;
    const st = s.current;
    if (!g || !st.press) return;
    const p = local(e);
    st.track.push(p.x, p.y);
    const dx = p.x - st.press.x;
    if (!st.press.drag && Math.abs(dx) > (e.pointerType === "touch" ? 10 : 4) && !st.press.repeated) {
      st.press.drag = true;
      st.press.x = p.x;
      st.press.car = st.car.x;
      stopTimer();
    }
    if (!st.press.drag) return;
    st.car.x = band(st.press.car - (p.x - st.press.x) / g.cw, 0, lineLength(g), 4);
    st.car.v = 0;
    kick();
  };

  const up = (e: PointerEvent<HTMLCanvasElement>) => {
    const st = s.current;
    const press = st.press;
    stopTimer();
    st.press = null;
    if (!press) return;
    if (press.drag) {
      const g = grid.current;
      const vx = st.track.velocity().x;
      if (vx > 500 || st.car.x < 0.5) {
        st.car.v = g ? -vx / g.cw : 0;
        returnCarriage(true);
      } else {
        st.carTo = clamp(Math.round(st.car.x), 0, g ? lineLength(g) : 0);
        kick();
      }
    } else if (!press.repeated && e.type === "pointerup") nextDemo();
  };

  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const st = s.current;
    if (e.key === "Enter") returnCarriage(false);
    else if (e.key === "Backspace") {
      st.carTo = Math.max(0, Math.round(st.carTo) - 1);
      st.car = { x: st.carTo, v: 0 };
      kick();
    } else if (e.key.length === 1) strike(e.key);
    else return;
    e.preventDefault();
  };

  return (
    <Frame
      n={25}
      name="Typewriter"
      hint="type · hold to repeat · fling the paper right"
      formula="x_paper = x_head − col·cw · return: spring 340ms, bounce 0.15"
      readout={<span ref={out}>{"col  0/48  line 01  cpm   0"}</span>}
    >
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="Typewriter. Focus and type, press Enter to return the carriage. Tap or hold to type demo text; drag the paper sideways and fling right to return."
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      />
    </Frame>
  );
}
