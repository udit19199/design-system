"use client";

import { useCallback, useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

export type Palette = {
  ink: string;
  ink2: string;
  ink3: string;
  line: string;
  lineSoft: string;
  accent: string;
  accentBright: string;
  bg: string;
  paper: string;
  dark: string;
};

export type Grid = {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  cw: number;
  lh: number;
  cols: number;
  rows: number;
  ox: number;
  oy: number;
  c: Palette;
  reduced: boolean;
};

type Options = {
  size?: number;
  lead?: number;
  setup?: (g: Grid) => void;
  frame: (g: Grid, dt: number, now: number) => boolean;
};

export function useGrid({ size = 12, lead = 1.5, setup, frame }: Options) {
  const ref = useRef<HTMLCanvasElement>(null);
  const grid = useRef<Grid | null>(null);
  const fns = useRef({ setup, frame });
  const kicker = useRef(() => {});

  useEffect(() => {
    fns.current = { setup, frame };
  });

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const cs = getComputedStyle(canvas);
    const v = (name: string) => cs.getPropertyValue(name).trim();
    const c: Palette = {
      ink: v("--ink"),
      ink2: v("--ink-2"),
      ink3: v("--ink-3"),
      line: v("--line"),
      lineSoft: v("--line-soft"),
      accent: v("--accent"),
      accentBright: v("--accent-bright"),
      bg: v("--bg"),
      paper: v("--paper"),
      dark: v("--dark"),
    };
    const font = `${size}px ${v("--plex")}`;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let last = 0;
    let visible = false;
    let alive = true;

    const tick = (now: number) => {
      raf = 0;
      const g = grid.current;
      if (!g) return;
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      ctx.clearRect(0, 0, g.w, g.h);
      ctx.font = font;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.globalAlpha = 1;
      const more = fns.current.frame(g, dt, now);
      if (more && visible) raf = requestAnimationFrame(tick);
      else last = 0;
    };
    const kick = () => {
      if (!raf && visible && grid.current) raf = requestAnimationFrame(tick);
    };
    kicker.current = kick;

    const measure = () => {
      if (!alive) return;
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = font;
      const cw = ctx.measureText("0").width;
      const lh = Math.round(size * lead);
      const cols = Math.floor(r.width / cw);
      const rows = Math.floor(r.height / lh);
      const prev = grid.current;
      const g: Grid = {
        ctx,
        w: r.width,
        h: r.height,
        cw,
        lh,
        cols,
        rows,
        ox: Math.round((r.width - cols * cw) / 2),
        oy: Math.round((r.height - rows * lh) / 2),
        c,
        reduced: motion.matches,
      };
      grid.current = g;
      if (!prev || prev.cols !== cols || prev.rows !== rows) fns.current.setup?.(g);
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      kick();
    };

    const onMotion = () => {
      if (grid.current) grid.current.reduced = motion.matches;
      kick();
    };
    const ro = new ResizeObserver(measure);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
    });
    ro.observe(canvas);
    io.observe(canvas);
    motion.addEventListener("change", onMotion);
    document.fonts.ready.then(measure);

    return () => {
      alive = false;
      ro.disconnect();
      io.disconnect();
      motion.removeEventListener("change", onMotion);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [size, lead]);

  const kick = useCallback(() => kicker.current(), []);
  return { ref, grid, kick };
}

export function useReadout() {
  const ref = useRef<HTMLSpanElement>(null);
  const last = useRef("");
  const say = useCallback((s: string) => {
    if (s === last.current || !ref.current) return;
    ref.current.textContent = s;
    last.current = s;
  }, []);
  return [ref, say] as const;
}

export const cx = (g: Grid, col: number) => g.ox + (col + 0.5) * g.cw;
export const cy = (g: Grid, row: number) => g.oy + (row + 0.5) * g.lh;

export function put(g: Grid, col: number, row: number, s: string, color: string) {
  if (s === " " || col < 0 || row < 0 || col >= g.cols || row >= g.rows) return;
  g.ctx.fillStyle = color;
  g.ctx.fillText(s, cx(g, col), cy(g, row));
}

export function text(g: Grid, col: number, row: number, s: string, color: string) {
  for (let i = 0; i < s.length; i++) put(g, col + i, row, s[i], color);
}

export function block(g: Grid, col: number, row: number, frac: number, color: string, gap = 0) {
  const e = Math.max(0, Math.min(8, Math.round(frac * 8)));
  if (!e || col < 0 || row < 0 || col >= g.cols || row >= g.rows) return;
  const h = (g.lh * e) / 8;
  const x = Math.round(g.ox + col * g.cw + gap);
  const x2 = Math.round(g.ox + (col + 1) * g.cw - gap);
  const y2 = g.oy + (row + 1) * g.lh;
  g.ctx.fillStyle = color;
  g.ctx.fillRect(x, Math.round(y2 - h), x2 - x, Math.round(y2) - Math.round(y2 - h));
}

export function local(e: ReactPointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

export function capture(e: ReactPointerEvent<HTMLElement>) {
  e.currentTarget.setPointerCapture(e.pointerId);
}

export type Spring = { x: number; v: number };
export type SpringParams = { k: number; c: number };

export function spring(duration: number, bounce = 0): SpringParams {
  const w = (2 * Math.PI) / duration;
  return { k: w * w, c: 2 * w * (1 - bounce) };
}

export function stepSpring(s: Spring, to: number, p: SpringParams, dt: number) {
  const n = Math.max(1, Math.ceil(dt * 240));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    s.v += (-p.k * (s.x - to) - p.c * s.v) * h;
    s.x += s.v * h;
  }
}

export function settle(s: Spring, to: number, eps: number) {
  if (Math.abs(s.x - to) > eps || Math.abs(s.v) > eps * 8) return false;
  s.x = to;
  s.v = 0;
  return true;
}

export const rubber = (over: number, dim: number) =>
  Math.sign(over) * (1 - 1 / ((Math.abs(over) * 0.55) / dim + 1)) * dim;

export const band = (x: number, min: number, max: number, dim: number) =>
  x < min ? min + rubber(x - min, dim) : x > max ? max + rubber(x - max, dim) : x;

export const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x));

export class Track {
  private s: { t: number; x: number; y: number }[] = [];
  push(x: number, y: number, t = performance.now()) {
    this.s.push({ t, x, y });
    while (this.s.length > 2 && t - this.s[0].t > 100) this.s.shift();
  }
  reset() {
    this.s = [];
  }
  velocity(now = performance.now()) {
    const a = this.s[0];
    const b = this.s[this.s.length - 1];
    if (!a || !b || a === b || now - b.t > 90) return { x: 0, y: 0 };
    const dt = (b.t - a.t) / 1000;
    return dt > 0 ? { x: (b.x - a.x) / dt, y: (b.y - a.y) / dt } : { x: 0, y: 0 };
  }
}

export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const num = (n: number, digits: number, width: number) => n.toFixed(digits).padStart(width);
