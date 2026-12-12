"use client";

import { useEffect, useRef } from "react";
import Frame from "./Frame";

const REST = Math.PI / 4;
const WAVE_MS = 400;

const axial = (a: number, b: number) => {
  let d = (a - b) % Math.PI;
  if (d > Math.PI / 2) d -= Math.PI;
  if (d < -Math.PI / 2) d += Math.PI;
  return d;
};

export default function CombField() {
  const ref = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const css = getComputedStyle(cv);
    const col = (n: string) => css.getPropertyValue(n).trim();
    const C = { ink: col("--ink"), acc: col("--accent") };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let pitch = 0;
    let cols = 0;
    let rows = 0;
    let xs = new Float32Array(0);
    let ys = new Float32Array(0);
    let th = new Float32Array(0);
    let tv = new Float32Array(0);
    let tt = new Float32Array(0);
    let heat = new Float32Array(0);
    let wave = new Float32Array(0);
    let waveAt = 0;
    let ptr: { x: number; y: number; t: number } | null = null;
    let pressId = -1;
    let touchUpAt = -1e9;
    let heading = 0;
    let speed = 0;
    let lastTap = { t: -1e9, x: 0, y: 0 };
    let raf = 0;
    let last = 0;
    let visible = true;

    const coherence = () => {
      let c = 0;
      let s = 0;
      for (let i = 0; i < th.length; i++) {
        c += Math.cos(2 * th[i]);
        s += Math.sin(2 * th[i]);
      }
      return th.length ? Math.hypot(c, s) / th.length : 0;
    };
    const report = () => {
      let hot = 0;
      for (let i = 0; i < heat.length; i++) if (heat[i] > 0.05) hot++;
      const deg = ((((heading * 180) / Math.PI) % 360) + 360) % 360;
      out.current!.textContent = `heading ${String(Math.round(deg)).padStart(3, "0")}° · ${speed.toFixed(2)} px/ms · coherence ${coherence().toFixed(2)} · combing ${String(hot).padStart(3, "0")}`;
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const len = pitch * 0.42;
      ctx.lineCap = "round";
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = C.ink;
      ctx.beginPath();
      for (let i = 0; i < th.length; i++) {
        if (heat[i] > 0.5) continue;
        const dx = Math.cos(th[i]) * len;
        const dy = Math.sin(th[i]) * len;
        ctx.moveTo(xs[i] - dx, ys[i] - dy);
        ctx.lineTo(xs[i] + dx, ys[i] + dy);
      }
      ctx.stroke();
      ctx.strokeStyle = C.acc;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < th.length; i++) {
        if (heat[i] <= 0.5) continue;
        const dx = Math.cos(th[i]) * len;
        const dy = Math.sin(th[i]) * len;
        ctx.moveTo(xs[i] - dx, ys[i] - dy);
        ctx.lineTo(xs[i] + dx, ys[i] + dy);
      }
      ctx.stroke();
    };

    const step = (t: number) => {
      const dt = Math.min(0.032, (t - (last || t)) / 1000);
      last = t;
      let moving = false;
      const k = 520;
      const z = 0.9;
      for (let i = 0; i < th.length; i++) {
        if (waveAt && wave[i] >= 0 && t - waveAt >= wave[i]) {
          tt[i] = REST;
          wave[i] = -1;
        }
        if (wave[i] >= 0) moving = true;
        const d = axial(tt[i], th[i]);
        if (reduce) {
          th[i] = tt[i];
          tv[i] = 0;
        } else {
          tv[i] += (k * d - 2 * z * Math.sqrt(k) * tv[i]) * dt;
          th[i] += tv[i] * dt;
          if (Math.abs(d) > 0.002 || Math.abs(tv[i]) > 0.01) moving = true;
          else {
            th[i] = tt[i];
            tv[i] = 0;
          }
        }
        if (heat[i] > 0) {
          heat[i] = Math.max(0, heat[i] - dt / 0.25);
          moving = true;
        }
      }
      if (!moving) speed = 0;
      return moving;
    };

    const tick = (t: number) => {
      raf = 0;
      const moving = step(t);
      draw();
      report();
      if (moving && visible) raf = requestAnimationFrame(tick);
      else last = 0;
    };
    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(tick);
    };

    const resize = () => {
      const r = cv.getBoundingClientRect();
      const dpr = devicePixelRatio || 1;
      w = r.width;
      h = r.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pitch = Math.max(14, w / 30);
      const nc = Math.floor(w / pitch);
      const nr = Math.floor(h / pitch);
      if (nc !== cols || nr !== rows) {
        cols = nc;
        rows = nr;
        const n = cols * rows;
        th = new Float32Array(n).fill(REST);
        tt = new Float32Array(n).fill(REST);
        tv = new Float32Array(n);
        heat = new Float32Array(n);
        wave = new Float32Array(n).fill(-1);
        xs = new Float32Array(n);
        ys = new Float32Array(n);
      }
      const ox = (w - (cols - 1) * pitch) / 2;
      const oy = (h - (rows - 1) * pitch) / 2;
      for (let i = 0; i < xs.length; i++) {
        xs[i] = ox + (i % cols) * pitch;
        ys[i] = oy + Math.floor(i / cols) * pitch;
      }
      draw();
      report();
    };

    const comb = (x: number, y: number, t: number, strength: number) => {
      if (!ptr) {
        ptr = { x, y, t };
        return;
      }
      const dx = x - ptr.x;
      const dy = y - ptr.y;
      const d = Math.hypot(dx, dy);
      const dt = Math.max(1, t - ptr.t);
      if (d < 0.5) return;
      heading = Math.atan2(dy, dx);
      speed = speed * 0.6 + (d / dt) * 0.4;
      const R = pitch * 3.2;
      const pull = strength * Math.min(1, 0.35 + speed * 0.6);
      for (let i = 0; i < xs.length; i++) {
        const q = Math.hypot(xs[i] - x, ys[i] - y);
        if (q >= R) continue;
        const f = pull * Math.pow(1 - q / R, 2);
        tt[i] = tt[i] + axial(heading, tt[i]) * f;
        wave[i] = -1;
        heat[i] = Math.max(heat[i], f * 1.6);
      }
      ptr = { x, y, t };
      kick();
    };

    const local = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const startWave = (x: number, y: number) => {
      const reach = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
      waveAt = performance.now();
      for (let i = 0; i < xs.length; i++) wave[i] = reduce ? 0 : (Math.hypot(xs[i] - x, ys[i] - y) / reach) * WAVE_MS;
      kick();
    };

    const down = (e: PointerEvent) => {
      if (pressId >= 0 || e.button > 0) return;
      const p = local(e);
      const near = e.timeStamp - lastTap.t < 300 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 24;
      lastTap = { t: e.timeStamp, x: p.x, y: p.y };
      if (near) {
        startWave(p.x, p.y);
        return;
      }
      pressId = e.pointerId;
      cv.setPointerCapture(e.pointerId);
      ptr = { x: p.x, y: p.y, t: e.timeStamp };
    };
    const move = (e: PointerEvent) => {
      if (pressId >= 0 && e.pointerId !== pressId) return;
      if (pressId < 0 && (e.pointerType !== "mouse" || e.timeStamp - touchUpAt < 50)) return;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      for (const ev of evs.length ? evs : [e]) {
        const p = local(ev);
        comb(p.x, p.y, ev.timeStamp, pressId >= 0 ? 1 : 0.4);
      }
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== pressId) return;
      pressId = -1;
      if (e.pointerType !== "mouse") {
        touchUpAt = e.timeStamp;
        ptr = null;
      }
    };
    const leave = () => {
      if (pressId < 0) ptr = null;
    };
    const key = (e: KeyboardEvent) => {
      const dirs: Record<string, number> = { ArrowRight: 0, ArrowDown: Math.PI / 2, ArrowLeft: Math.PI, ArrowUp: -Math.PI / 2 };
      if (e.key in dirs) {
        heading = dirs[e.key];
        const a = ((heading % Math.PI) + Math.PI) % Math.PI;
        tt.fill(a);
        th.fill(a);
        tv.fill(0);
        wave.fill(-1);
      } else if (e.key === "Escape" || e.key === "r" || e.key === "R") {
        tt.fill(REST);
        th.fill(REST);
        tv.fill(0);
        wave.fill(-1);
      } else return;
      e.preventDefault();
      draw();
      report();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) kick();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
    });
    io.observe(cv);
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    cv.addEventListener("pointerleave", leave);
    cv.addEventListener("keydown", key);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", up);
      cv.removeEventListener("pointerleave", leave);
      cv.removeEventListener("keydown", key);
    };
  }, []);

  return (
    <Frame
      n={39}
      name="Comb Field"
      hint="drag to comb · double-tap to brush flat"
      formula="θᵢ ← θᵢ + w(d)·∠(φ, θᵢ) mod π, w = a(1 − d/R)² · C = |⟨e^{2iθ}⟩|"
      readout={<span ref={out}>heading 000° · 0.00 px/ms · coherence 1.00 · combing 000</span>}
    >
      <canvas ref={ref} tabIndex={0} aria-label="Hatch field. Arrow keys comb every stroke one way, R resets." />
    </Frame>
  );
}
