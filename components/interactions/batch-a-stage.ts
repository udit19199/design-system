"use client";

import { useEffect, type RefObject } from "react";

export type Tokens = {
  ink: string;
  ink2: string;
  ink3: string;
  line: string;
  soft: string;
  accent: string;
  bright: string;
  bg: string;
  paper: string;
  dark: string;
  mono: string;
};

export type Stage = {
  cv: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tok: Tokens;
  W: number;
  H: number;
  reduce: boolean;
  on: AddEventListenerOptions;
  wake: () => void;
  focused: () => boolean;
  say: (text: string) => void;
};

export type Sim = {
  step: (dt: number) => boolean;
  draw: () => void;
};

export const TAU = Math.PI * 2;
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export const pad = (n: number, w = 2) => String(n).padStart(w, "0");
export const fix = (v: number, d: number, w: number) => v.toFixed(d).padStart(w);

export const rubber = (over: number, dim: number) =>
  Math.sign(over) * (1 - 1 / ((Math.abs(over) * 0.55) / dim + 1)) * dim;

export const project = (v: number, rate = 0.998) => ((v / 1000) * rate) / (1 - rate);

export const spring = (response: number, damping: number) => {
  const wn = TAU / response;
  return { k: wn * wn, c: 2 * damping * wn };
};

export const seeded = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export class Velocity {
  private h: [number, number][] = [];
  reset(t: number, x: number) {
    this.h = [[t, x]];
  }
  push(t: number, x: number) {
    this.h.push([t, x]);
    while (this.h.length > 2 && t - this.h[0][0] > 100) this.h.shift();
  }
  get(now: number) {
    const h = this.h;
    if (h.length < 2) return 0;
    const [t1, x1] = h[h.length - 1];
    if (now - t1 > 90) return 0;
    const [t0, x0] = h[0];
    return t1 > t0 ? ((x1 - x0) / (t1 - t0)) * 1000 : 0;
  }
}

export const local = (cv: HTMLCanvasElement, e: { clientX: number; clientY: number }) => {
  const r = cv.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
};

export function useStage(
  ref: RefObject<HTMLCanvasElement | null>,
  outRef: RefObject<HTMLSpanElement | null>,
  setup: (s: Stage) => Sim,
) {
  useEffect(() => {
    const cv = ref.current;
    const out = outRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !out || !ctx) return;
    const css = getComputedStyle(cv);
    const v = (n: string) => css.getPropertyValue(n).trim();
    const ac = new AbortController();
    let raf = 0;
    let last = 0;
    let seen = true;

    const frame = (t: number) => {
      const dt = Math.min((t - last) / 1000, 1 / 30);
      last = t;
      const live = sim.step(dt);
      sim.draw();
      raf = live && seen ? requestAnimationFrame(frame) : 0;
    };

    const s: Stage = {
      cv,
      ctx,
      tok: {
        ink: v("--ink"),
        ink2: v("--ink-2"),
        ink3: v("--ink-3"),
        line: v("--line"),
        soft: v("--line-soft"),
        accent: v("--accent"),
        bright: v("--accent-bright"),
        bg: v("--bg"),
        paper: v("--paper"),
        dark: v("--dark"),
        mono: v("--plex") || "monospace",
      },
      W: 0,
      H: 0,
      reduce: matchMedia("(prefers-reduced-motion: reduce)").matches,
      on: { signal: ac.signal },
      wake: () => {
        if (raf || !seen) return;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      },
      focused: () => cv.matches(":focus-visible"),
      say: (text) => {
        if (out.textContent !== text) out.textContent = text;
      },
    };
    const sim = setup(s);

    const resize = () => {
      const dpr = devicePixelRatio || 1;
      s.W = cv.clientWidth;
      s.H = cv.clientHeight;
      cv.width = Math.round(s.W * dpr);
      cv.height = Math.round(s.H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sim.draw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) s.wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(cv);
    cv.addEventListener("focus", sim.draw, s.on);
    cv.addEventListener("blur", sim.draw, s.on);

    return () => {
      ac.abort();
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [ref, outRef, setup]);
}

export const focusRing = (s: Stage) => {
  if (!s.focused()) return;
  s.ctx.strokeStyle = s.tok.accent;
  s.ctx.lineWidth = 1;
  s.ctx.strokeRect(0.5, 0.5, s.W - 1, s.H - 1);
};
