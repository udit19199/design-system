"use client";

import { useEffect, useRef } from "react";
import Frame from "./Frame";

const COLS = 48;
const RATE = 10;
const MEMORY = 30;

const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export default function SeedLife() {
  const ref = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const css = getComputedStyle(cv);
    const col = (n: string) => css.getPropertyValue(n).trim();
    const C = { ink: col("--ink"), ink3: col("--ink-3"), soft: col("--line-soft"), acc: col("--accent") };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const rows = 36;
    const n = COLS * rows;
    let cells = new Uint8Array(n);
    let prev = new Uint8Array(n);
    let gen = 0;
    let born = 0;
    let died = 0;
    let settled = 0;
    let paused = false;
    let seed = 3;
    let history: number[] = [];
    let w = 0;
    let h = 0;
    let pitch = 0;
    let ox = 0;
    let oy = 0;
    let raf = 0;
    let acc = 0;
    let last = 0;
    let visible = true;
    let paint: { id: number; x: number; y: number; value: number } | null = null;

    const hash = (a: Uint8Array) => {
      let x = 2166136261;
      for (let i = 0; i < a.length; i++) x = Math.imul(x ^ a[i], 16777619);
      return x >>> 0;
    };

    const reseed = () => {
      const rnd = seeded(seed);
      cells = new Uint8Array(n);
      prev = new Uint8Array(n);
      for (let y = 10; y < rows - 10; y++) for (let x = 14; x < COLS - 14; x++) cells[y * COLS + x] = rnd() < 0.34 ? 1 : 0;
      gen = 0;
      born = 0;
      died = 0;
      settled = 0;
      history = [];
    };
    reseed();

    const pop = () => cells.reduce((s, c) => s + c, 0);

    const report = () => {
      const state = settled ? `settled p${settled}` : paint ? "seeding" : paused ? "paused" : `${RATE} gen/s`;
      out.current!.textContent = `gen ${String(gen).padStart(4, "0")} · pop ${String(pop()).padStart(4, "0")} · +${String(born).padStart(2, "0")} −${String(died).padStart(2, "0")} · ${state}`;
    };

    const generate = () => {
      const next = new Uint8Array(n);
      born = 0;
      died = 0;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < COLS; x++) {
          let k = 0;
          for (let dy = -1; dy <= 1; dy++) {
            const yy = y + dy;
            if (yy < 0 || yy >= rows) continue;
            for (let dx = -1; dx <= 1; dx++) {
              const xx = x + dx;
              if ((dx || dy) && xx >= 0 && xx < COLS) k += cells[yy * COLS + xx];
            }
          }
          const i = y * COLS + x;
          const alive = cells[i] ? k === 2 || k === 3 : k === 3;
          next[i] = alive ? 1 : 0;
          if (alive && !cells[i]) born++;
          if (!alive && cells[i]) died++;
        }
      }
      prev = cells;
      cells = next;
      gen++;
      const hs = hash(cells);
      const at = history.lastIndexOf(hs);
      if (at >= 0) settled = history.length - at;
      history.push(hs);
      if (history.length > MEMORY) history.shift();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const r = pitch * 0.42;
      ctx.fillStyle = C.soft;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        if (cells[i] || prev[i]) continue;
        const x = ox + (i % COLS) * pitch + pitch / 2;
        const y = oy + Math.floor(i / COLS) * pitch + pitch / 2;
        ctx.rect(x - 0.75, y - 0.75, 1.5, 1.5);
      }
      ctx.fill();
      const layer = (style: string, test: (i: number) => boolean, rad: number) => {
        ctx.fillStyle = style;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          if (!test(i)) continue;
          const x = ox + (i % COLS) * pitch + pitch / 2;
          const y = oy + Math.floor(i / COLS) * pitch + pitch / 2;
          ctx.moveTo(x + rad, y);
          ctx.arc(x, y, rad, 0, Math.PI * 2);
        }
        ctx.fill();
      };
      layer(C.ink3, (i) => !cells[i] && prev[i] === 1, r * 0.45);
      layer(C.ink, (i) => cells[i] === 1 && (prev[i] === 1 || settled > 0 || gen === 0), r);
      if (!settled && gen > 0) layer(C.acc, (i) => cells[i] === 1 && !prev[i], r);
    };

    const running = () => visible && !paused && !paint && !settled;

    const tick = (t: number) => {
      raf = 0;
      if (running()) {
        acc += Math.min(0.1, (t - (last || t)) / 1000);
        last = t;
        if (acc >= 1 / RATE) {
          acc = 0;
          generate();
          draw();
          report();
        }
        raf = requestAnimationFrame(tick);
      } else {
        last = 0;
        acc = 0;
      }
    };
    const kick = () => {
      if (reduce && running()) {
        for (let k = 0; k < 1000 && !settled; k++) generate();
        draw();
        report();
        return;
      }
      if (!raf && running()) raf = requestAnimationFrame(tick);
    };

    const resize = () => {
      const r = cv.getBoundingClientRect();
      const dpr = devicePixelRatio || 1;
      w = r.width;
      h = r.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pitch = Math.min((w * 0.94) / COLS, (h * 0.94) / rows);
      ox = (w - pitch * COLS) / 2;
      oy = (h - pitch * rows) / 2;
      draw();
    };

    const cellAt = (x: number, y: number) => {
      const cx = Math.floor((x - ox) / pitch);
      const cy = Math.floor((y - oy) / pitch);
      return cx < 0 || cy < 0 || cx >= COLS || cy >= rows ? -1 : cy * COLS + cx;
    };
    const set = (x: number, y: number, v: number) => {
      const i = cellAt(x, y);
      if (i < 0) return;
      cells[i] = v;
      prev[i] = v;
    };
    const local = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const down = (e: PointerEvent) => {
      if (paint || e.button > 0) return;
      const p = local(e);
      const i = cellAt(p.x, p.y);
      if (i < 0) return;
      cv.setPointerCapture(e.pointerId);
      paint = { id: e.pointerId, x: p.x, y: p.y, value: cells[i] ? 0 : 1 };
      settled = 0;
      history = [];
      set(p.x, p.y, paint.value);
      draw();
      report();
    };
    const move = (e: PointerEvent) => {
      if (!paint || e.pointerId !== paint.id) return;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      for (const ev of evs.length ? evs : [e]) {
        const p = local(ev);
        const steps = Math.max(1, Math.ceil(Math.hypot(p.x - paint.x, p.y - paint.y) / (pitch / 2)));
        for (let k = 1; k <= steps; k++) set(paint.x + ((p.x - paint.x) * k) / steps, paint.y + ((p.y - paint.y) * k) / steps, paint.value);
        paint.x = p.x;
        paint.y = p.y;
      }
      draw();
    };
    const up = (e: PointerEvent) => {
      if (!paint || e.pointerId !== paint.id) return;
      paint = null;
      report();
      kick();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === " ") {
        paused = !paused;
      } else if (e.key === "r" || e.key === "R") {
        seed++;
        reseed();
      } else if (e.key === "c" || e.key === "C") {
        cells = new Uint8Array(n);
        prev = new Uint8Array(n);
        settled = 1;
        gen = 0;
        born = 0;
        died = 0;
      } else if (e.key === "ArrowRight" && (paused || settled)) {
        settled = 0;
        generate();
      } else return;
      e.preventDefault();
      draw();
      report();
      kick();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) kick();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(cv);
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    cv.addEventListener("keydown", key);
    report();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", up);
      cv.removeEventListener("keydown", key);
    };
  }, []);

  return (
    <Frame
      n={36}
      name="Seed Life"
      hint="draw to seed · it waits while you draw"
      formula="B3/S23 · alive′ = n = 3 ∨ (alive ∧ n = 2) · stop when state repeats within 30"
      readout={<span ref={out}>gen 0000 · pop 0000 · +00 −00 · 10 gen/s</span>}
    >
      <canvas ref={ref} tabIndex={0} aria-label="Cellular automaton. Draw to seed cells. Space pauses, Right arrow steps, R reseeds, C clears." />
    </Frame>
  );
}
