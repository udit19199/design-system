"use client";

import { useCallback, useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

export const VW = 400;
export const VH = 300;

export type Colors = {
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
  plex: string;
};

export type Tick = {
  ctx: CanvasRenderingContext2D;
  dt: number;
  px: number;
  c: Colors;
  reduced: boolean;
  out: (text: string) => void;
};

export type Spring = { x: number; v: number; t: number };

export const spring = (x: number): Spring => ({ x, v: 0, t: x });

export function step(s: Spring, dt: number, response: number, zeta: number, eps = 0.02) {
  const k = (2 * Math.PI / response) ** 2;
  const c = (4 * Math.PI * zeta) / response;
  s.v += (-k * (s.x - s.t) - c * s.v) * dt;
  s.x += s.v * dt;
  if (Math.abs(s.x - s.t) < eps && Math.abs(s.v) < eps * 4) settle(s);
}

export const atRest = (s: Spring) => s.x === s.t && s.v === 0;

export function settle(s: Spring) {
  s.x = s.t;
  s.v = 0;
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function rubber(over: number, dim: number, k = 0.55) {
  return (over * dim * k) / (dim + k * Math.abs(over));
}

export function band(v: number, lo: number, hi: number, dim: number) {
  if (v < lo) return lo - rubber(lo - v, dim);
  if (v > hi) return hi + rubber(v - hi, dim);
  return v;
}

export function project(v: number, d = 0.998) {
  return ((v / 1000) * d) / (1 - d);
}

export type Sample = { x: number; y: number; t: number };

export function track(h: Sample[], x: number, y: number, t: number) {
  h.push({ x, y, t });
  while (h.length > 2 && t - h[0].t > 90) h.shift();
}

export function velocity(h: Sample[]): [number, number] {
  if (h.length < 2) return [0, 0];
  const a = h[0];
  const b = h[h.length - 1];
  const dt = (b.t - a.t) / 1000;
  if (dt <= 0 || performance.now() - b.t > 80) return [0, 0];
  return [(b.x - a.x) / dt, (b.y - a.y) / dt];
}

export function local(e: ReactPointerEvent<Element>) {
  const r = e.currentTarget.getBoundingClientRect();
  return { x: ((e.clientX - r.left) * VW) / r.width, y: ((e.clientY - r.top) * VH) / r.height };
}

export function capture(e: ReactPointerEvent<Element>) {
  e.currentTarget.setPointerCapture(e.pointerId);
}

export type Pt = [number, number];

export const iso = (ox: number, oy: number, u: number) => (x: number, y: number, z: number): Pt => [
  ox + (x - y) * u,
  oy + ((x + y) * u) / 2 - z * u,
];

export function poly(ctx: CanvasRenderingContext2D, pts: Pt[], fill: string | null, stroke: string | null) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

export function seg(ctx: CanvasRenderingContext2D, a: Pt, b: Pt, stroke: string) {
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

export function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function box(
  ctx: CanvasRenderingContext2D,
  P: (x: number, y: number, z: number) => Pt,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  fill: string,
  stroke: string,
  top: string = stroke,
) {
  poly(ctx, [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], fill, stroke);
  poly(ctx, [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], fill, stroke);
  poly(ctx, [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], fill, top);
}

export function slab(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  wBot: number,
  wTop: number,
  h: number,
  fill: string,
  stroke: string,
  top: string = stroke,
) {
  const b = (w: number, y: number): Pt[] => [
    [cx, y - w / 2],
    [cx + w, y],
    [cx, y + w / 2],
    [cx - w, y],
  ];
  const lo = b(wBot, cy);
  const hi = b(wTop, cy - h);
  poly(ctx, [lo[3], lo[2], hi[2], hi[3]], fill, stroke);
  poly(ctx, [lo[1], lo[2], hi[2], hi[1]], fill, stroke);
  poly(ctx, hi, fill, top);
}

export function plate(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  t: number,
  fill: string,
  stroke: string,
  hole: string | null,
  top: string = stroke,
) {
  slab(ctx, cx, cy + t, w, w, t, fill, stroke, top);
  if (hole) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.112, w * 0.056, 0, 0, Math.PI * 2);
    ctx.strokeStyle = hole;
    ctx.stroke();
  }
}

export function text(
  ctx: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  color: string,
  align: CanvasTextAlign = "left",
) {
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(s, x, y);
}

export const f1 = (n: number) => (Math.abs(n) < 0.05 ? 0 : n).toFixed(1);

export function useStage<S>(init: () => S, frame: (k: Tick, s: S) => boolean) {
  const ref = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);
  const state = useRef<S | null>(null);
  if (state.current === null) state.current = init();
  const kickRef = useRef<() => void>(() => {});

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const s = state.current as S;
    const cs = getComputedStyle(cv);
    const v = (n: string) => cs.getPropertyValue(n).trim();
    const c: Colors = {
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
      plex: v("--plex") || "monospace",
    };
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0;
    let dpr = 1;
    let raf = 0;
    let last = 0;
    let visible = false;
    let shown = "";
    const write = (t: string) => {
      if (t !== shown && out.current) out.current.textContent = shown = t;
    };
    const run = (now: number) => {
      raf = 0;
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      const sc = w / VW;
      ctx.setTransform(dpr * sc, 0, 0, dpr * sc, 0, 0);
      ctx.clearRect(0, 0, VW, VH);
      ctx.lineWidth = 1 / sc;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.globalAlpha = 1;
      ctx.font = `9px ${c.plex}`;
      ctx.textBaseline = "middle";
      const more = frame({ ctx, dt, px: 1 / sc, c, reduced: mq.matches, out: write }, s);
      if (more && visible) raf = requestAnimationFrame(run);
      else last = 0;
    };
    const kick = () => {
      if (!raf && visible && w > 0) raf = requestAnimationFrame(run);
    };
    kickRef.current = kick;
    const ro = new ResizeObserver(([e]) => {
      w = e.contentRect.width;
      dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(e.contentRect.height * dpr);
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      kick();
    });
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) kick();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
    });
    ro.observe(cv);
    io.observe(cv);
    return () => {
      ro.disconnect();
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
      kickRef.current = () => {};
    };
  }, [frame]);

  const kick = useCallback(() => kickRef.current(), []);
  return { ref, out, s: state.current, kick };
}
