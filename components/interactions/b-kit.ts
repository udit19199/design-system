import { useEffect, useRef, type PointerEvent } from "react";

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
  mono: string;
  sans: string;
};

export type Scene = {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  c: Palette;
  reduced: boolean;
  say: (text: string) => void;
};

export type Spring = { x: number; v: number };

export const TAU = Math.PI * 2;

export function useScene(step: (s: Scene, dt: number) => boolean) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const wakeRef = useRef(() => {});

  useEffect(() => {
    const el = canvas.current;
    const out = readout.current;
    const ctx = el?.getContext("2d");
    if (!el || !out || !ctx) return;
    const cs = getComputedStyle(el);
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
      mono: v("--plex"),
      sans: v("--sans"),
    };
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let dpr = 1;
    let raf = 0;
    let last = 0;
    let visible = false;
    let text = "";
    const scene: Scene = {
      ctx,
      w: 0,
      h: 0,
      c,
      reduced: motion.matches,
      say: (t) => {
        if (t === text) return;
        text = t;
        out.textContent = t;
      },
    };
    const frame = (t: number) => {
      raf = 0;
      const dt = last ? Math.min((t - last) / 1000, 1 / 20) : 1 / 60;
      last = t;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, scene.w, scene.h);
      if (step(scene, dt) && visible) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const start = () => {
      if (!raf && visible && scene.w) raf = requestAnimationFrame(frame);
    };
    const redraw = () => {
      if (!scene.w) return;
      cancelAnimationFrame(raf);
      raf = 0;
      frame(performance.now());
    };
    wakeRef.current = start;
    const ro = new ResizeObserver(([entry]) => {
      dpr = devicePixelRatio || 1;
      scene.w = entry.contentRect.width;
      scene.h = entry.contentRect.height;
      el.width = Math.round(scene.w * dpr);
      el.height = Math.round(scene.h * dpr);
      redraw();
    });
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
    });
    const onMotion = () => {
      scene.reduced = motion.matches;
      start();
    };
    ro.observe(el);
    io.observe(el);
    motion.addEventListener("change", onMotion);
    document.fonts.ready.then(redraw);
    return () => {
      ro.disconnect();
      io.disconnect();
      motion.removeEventListener("change", onMotion);
      cancelAnimationFrame(raf);
      wakeRef.current = () => {};
    };
  }, []);

  return { canvas, readout, wake: () => wakeRef.current() };
}

export function spring(s: Spring, target: number, response: number, zeta: number, dt: number) {
  const k = (TAU / response) ** 2;
  const c = (4 * Math.PI * zeta) / response;
  const n = Math.max(1, Math.ceil(dt * 480));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    s.v += (-k * (s.x - target) - c * s.v) * h;
    s.x += s.v * h;
  }
}

export const resting = (s: Spring, target: number, eps: number) =>
  Math.abs(s.x - target) < eps && Math.abs(s.v) < eps * 10;

export const rubber = (over: number, dim: number) =>
  Math.sign(over) * (1 - 1 / ((Math.abs(over) * 0.55) / dim + 1)) * dim;

export function band(x: number, lo: number, hi: number, dim: number) {
  if (x < lo) return lo + rubber(x - lo, dim);
  if (x > hi) return hi + rubber(x - hi, dim);
  return x;
}

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export const project = (v: number, d = 0.998) => ((v / 1000) * d) / (1 - d);

export class Velocity {
  private pts: { t: number; x: number }[] = [];
  reset(x: number) {
    this.pts = [{ t: performance.now(), x }];
  }
  push(x: number) {
    const t = performance.now();
    this.pts.push({ t, x });
    while (this.pts.length > 2 && t - this.pts[0].t > 100) this.pts.shift();
  }
  get() {
    const now = performance.now();
    const a = this.pts[0];
    const b = this.pts[this.pts.length - 1];
    if (!a || !b || now - b.t > 90 || b.t - a.t < 8) return 0;
    return ((b.x - a.x) / (b.t - a.t)) * 1000;
  }
}

export function local(e: PointerEvent<HTMLCanvasElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

export function grab(e: PointerEvent<HTMLCanvasElement>) {
  e.currentTarget.setPointerCapture(e.pointerId);
  e.currentTarget.style.cursor = "grabbing";
}

export function letGo(e: PointerEvent<HTMLCanvasElement>, cursor = "grab") {
  e.currentTarget.style.cursor = cursor;
}

export const font = (c: Palette, px: number, weight = 400) => `${weight} ${px}px ${c.mono}`;
export const sans = (c: Palette, px: number, weight = 500) => `${weight} ${px}px ${c.sans}`;

export function tick(ctx: CanvasRenderingContext2D, cx: number, cy: number, a: number, r0: number, r1: number) {
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  ctx.moveTo(cx + ca * r0, cy + sa * r0);
  ctx.lineTo(cx + ca * r1, cy + sa * r1);
}

export const signed = (x: number, digits = 1) => (x >= 0 ? "+" : "−") + Math.abs(x).toFixed(digits);
