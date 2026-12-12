"use client";

import { useEffect, useRef } from "react";
import Frame from "./Frame";

const COLS = 14;
const ROWS = 10;
const PULL = 0.38;
const PULL_HELD = 0.62;

type Mod = { rx: number; ry: number; x: number; y: number; vx: number; vy: number; kind: number };

const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export default function MagnetGrid() {
  const ref = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const css = getComputedStyle(cv);
    const col = (n: string) => css.getPropertyValue(n).trim();
    const C = { ink: col("--ink"), ink3: col("--ink-3"), line: col("--line"), soft: col("--line-soft"), acc: col("--accent") };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rnd = seeded(11);
    const kinds = Array.from({ length: COLS * ROWS }, () => Math.floor(rnd() * 5));

    let w = 0;
    let h = 0;
    let pitch = 0;
    let mods: Mod[] = [];
    let mag: { x: number; y: number } | null = null;
    let held = false;
    let pull = PULL;
    let pullV = 0;
    let dragId = -1;
    let touchUpAt = -1e9;
    let keyMag = false;
    let near = -1;
    let nearD = 0;
    let raf = 0;
    let last = 0;
    let visible = true;

    const radius = () => pitch * (held ? 4.6 : 3.4);

    const report = () => {
      let dmax = 0;
      for (const m of mods) dmax = Math.max(dmax, Math.hypot(m.x - m.rx, m.y - m.ry));
      const label = near < 0 ? "---" : String.fromCharCode(65 + Math.floor(near / COLS)) + String((near % COLS) + 1).padStart(2, "0");
      out.current!.textContent = `pull ${pull.toFixed(2)} · R ${String(Math.round(radius())).padStart(3, "0")}px · near ${label} ${String(Math.round(nearD)).padStart(3, "0")}px · Δmax ${dmax.toFixed(1)}px`;
    };

    const drawMod = (m: Mod, s: number, live: boolean) => {
      const x = m.x - s / 2;
      const y = m.y - s / 2;
      ctx.fillStyle = live ? C.acc : C.ink;
      ctx.strokeStyle = live ? C.acc : C.ink;
      if (live || m.kind === 0) ctx.fillRect(x, y, s, s);
      else if (m.kind === 1) {
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(m.x, m.y, s * 0.42, 0, Math.PI * 2);
        ctx.stroke();
      } else if (m.kind === 2) {
        const p = s / 3;
        for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) ctx.fillRect(x + p * (a + 0.5) - 0.7, y + p * (b + 0.5) - 0.7, 1.4, 1.4);
      } else if (m.kind === 3) {
        ctx.lineWidth = 1;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, s, s);
        ctx.clip();
        ctx.beginPath();
        for (let d = -s; d < s; d += 3.5) {
          ctx.moveTo(x + d, y + s);
          ctx.lineTo(x + d + s, y);
        }
        ctx.stroke();
        ctx.restore();
        ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
      } else {
        ctx.fillStyle = C.ink3;
        ctx.fillRect(m.x - 1, m.y - 1, 2, 2);
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = C.soft;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const m of mods) {
        if (Math.hypot(m.x - m.rx, m.y - m.ry) < 0.5) continue;
        ctx.moveTo(m.rx, m.ry);
        ctx.lineTo(m.x, m.y);
      }
      ctx.stroke();
      const s = pitch * 0.46;
      mods.forEach((m, i) => {
        const d = Math.hypot(m.x - m.rx, m.y - m.ry);
        drawMod(m, s * (1 - Math.min(0.35, d / (pitch * 6))), i === near && mag !== null);
      });
      if (mag) {
        ctx.strokeStyle = C.line;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.arc(mag.x, mag.y, radius(), 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    };

    const step = (t: number) => {
      const dt = Math.min(0.032, (t - (last || t)) / 1000);
      last = t;
      let moving = false;
      const target = held ? PULL_HELD : PULL;
      if (reduce) {
        pull = target;
        pullV = 0;
      } else {
        pullV += (300 * (target - pull) - 2 * 0.9 * Math.sqrt(300) * pullV) * dt;
        pull += pullV * dt;
        if (Math.abs(target - pull) > 0.001) moving = true;
      }
      const R = radius();
      near = -1;
      nearD = Infinity;
      const k = mag ? 260 : 200;
      const z = mag ? 0.75 : 0.85;
      for (let i = 0; i < mods.length; i++) {
        const m = mods[i];
        let tx = m.rx;
        let ty = m.ry;
        if (mag) {
          const dx = mag.x - m.rx;
          const dy = mag.y - m.ry;
          const d = Math.hypot(dx, dy);
          if (d < nearD) {
            nearD = d;
            near = i;
          }
          if (d < R) {
            const f = pull * Math.pow(1 - d / R, 2);
            tx += dx * f;
            ty += dy * f;
          }
        }
        if (reduce) {
          m.x = tx;
          m.y = ty;
          continue;
        }
        m.vx += (k * (tx - m.x) - 2 * z * Math.sqrt(k) * m.vx) * dt;
        m.vy += (k * (ty - m.y) - 2 * z * Math.sqrt(k) * m.vy) * dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (Math.abs(tx - m.x) > 0.05 || Math.abs(ty - m.y) > 0.05 || Math.abs(m.vx) + Math.abs(m.vy) > 0.5) moving = true;
        else {
          m.x = tx;
          m.y = ty;
          m.vx = 0;
          m.vy = 0;
        }
      }
      if (!mag) nearD = 0;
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
      pitch = Math.min(w / (COLS + 1), h / (ROWS + 1));
      const ox = (w - pitch * (COLS - 1)) / 2;
      const oy = (h - pitch * (ROWS - 1)) / 2;
      mods = kinds.map((kind, i) => {
        const rx = ox + (i % COLS) * pitch;
        const ry = oy + Math.floor(i / COLS) * pitch;
        return { rx, ry, x: rx, y: ry, vx: 0, vy: 0, kind };
      });
      step(performance.now());
      last = 0;
      draw();
    };

    const local = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const down = (e: PointerEvent) => {
      if (dragId >= 0) return;
      dragId = e.pointerId;
      cv.setPointerCapture(e.pointerId);
      keyMag = false;
      mag = local(e);
      held = true;
      kick();
    };
    const move = (e: PointerEvent) => {
      if (dragId >= 0 && e.pointerId !== dragId) return;
      if (dragId < 0 && (e.pointerType !== "mouse" || e.timeStamp - touchUpAt < 50)) return;
      keyMag = false;
      mag = local(e);
      kick();
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== dragId) return;
      dragId = -1;
      held = false;
      if (e.pointerType !== "mouse") {
        mag = null;
        touchUpAt = e.timeStamp;
      }
      kick();
    };
    const leave = (e: PointerEvent) => {
      if (dragId >= 0 || keyMag) return;
      if (e.pointerType === "mouse") {
        mag = null;
        kick();
      }
    };
    const key = (e: KeyboardEvent) => {
      const dx = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      const dy = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
      if (dx || dy) {
        const base = mag ?? { x: w / 2, y: h / 2 };
        mag = { x: Math.min(w, Math.max(0, base.x + dx * pitch)), y: Math.min(h, Math.max(0, base.y + dy * pitch)) };
        keyMag = true;
      } else if (e.key === " ") {
        if (e.repeat) return;
        held = !held;
        if (!mag) mag = { x: w / 2, y: h / 2 };
        keyMag = true;
      } else if (e.key === "Escape") {
        mag = null;
        held = false;
        keyMag = false;
      } else return;
      e.preventDefault();
      kick();
    };
    const blur = () => {
      if (!keyMag) return;
      mag = null;
      held = false;
      keyMag = false;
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
    cv.addEventListener("blur", blur);
    report();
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
      cv.removeEventListener("blur", blur);
    };
  }, []);

  return (
    <Frame
      n={33}
      name="Magnet Grid"
      hint="hover to attract · press to pull harder"
      formula="pᵢ = rᵢ + (m − rᵢ) · a · (1 − d/R)² · spring k 260, ζ 0.75"
      readout={<span ref={out}>pull 0.38 · R 000px · near --- 000px · Δmax 0.0px</span>}
    >
      <canvas ref={ref} tabIndex={0} aria-label="Magnet grid. Arrow keys move the magnet, Space pulls harder, Escape releases." />
    </Frame>
  );
}
