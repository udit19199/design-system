"use client";

import { useEffect, useRef } from "react";
import Frame from "./Frame";

const COLS = 33;
const ROWS = 25;
const K_LINK = 420;
const K_HOME = 26;
const DAMP = 7;
const SUB = 3;

const rubber = (over: number, dim: number) => (1 - 1 / ((over * 0.55) / dim + 1)) * dim;

export default function DotFabric() {
  const ref = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const css = getComputedStyle(cv);
    const col = (n: string) => css.getPropertyValue(n).trim();
    const C = { ink: col("--ink"), ink3: col("--ink-3"), soft: col("--line-soft"), acc: col("--accent") };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const n = COLS * ROWS;
    const rx = new Float32Array(n);
    const ry = new Float32Array(n);
    const px = new Float32Array(n);
    const py = new Float32Array(n);
    const vx = new Float32Array(n);
    const vy = new Float32Array(n);
    const pinned = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const x = i % COLS;
      const y = Math.floor(i / COLS);
      pinned[i] = x === 0 || y === 0 || x === COLS - 1 || y === ROWS - 1 ? 1 : 0;
    }
    let w = 0;
    let h = 0;
    let pitch = 0;
    let grab: { id: number; i: number; dx: number; dy: number; samples: { t: number; x: number; y: number }[] } | null = null;
    let keyNode = Math.floor(ROWS / 2) * COLS + Math.floor(COLS / 2);
    let maxStretch = 1;
    let energy = 0;
    let raf = 0;
    let last = 0;
    let visible = true;
    let live = -1;

    const report = () => {
      const i = grab ? grab.i : live >= 0 ? live : keyNode;
      const d = Math.hypot(px[i] - rx[i], py[i] - ry[i]);
      out.current!.textContent = `stretch ${maxStretch.toFixed(2)}× · node ${String(i % COLS).padStart(2, "0")},${String(Math.floor(i / COLS)).padStart(2, "0")} · Δ ${String(Math.round(d)).padStart(3, "0")}px · energy ${energy.toFixed(3)}`;
    };

    const link = (i: number, j: number, fx: Float32Array, fy: Float32Array) => {
      const dx = px[j] - px[i];
      const dy = py[j] - py[i];
      const d = Math.hypot(dx, dy) || 1;
      const s = d / pitch;
      if (s > maxStretch) maxStretch = s;
      const f = K_LINK * (d - pitch) / d;
      fx[i] += f * dx;
      fy[i] += f * dy;
      fx[j] -= f * dx;
      fy[j] -= f * dy;
    };

    const fx = new Float32Array(n);
    const fy = new Float32Array(n);
    const step = (dt: number) => {
      maxStretch = 1;
      for (let s = 0; s < SUB; s++) {
        const h2 = dt / SUB;
        fx.fill(0);
        fy.fill(0);
        for (let y = 0; y < ROWS; y++) {
          for (let x = 0; x < COLS; x++) {
            const i = y * COLS + x;
            if (x < COLS - 1) link(i, i + 1, fx, fy);
            if (y < ROWS - 1) link(i, i + COLS, fx, fy);
          }
        }
        for (let i = 0; i < n; i++) {
          if (pinned[i] || (grab && grab.i === i)) continue;
          vx[i] += (fx[i] + K_HOME * (rx[i] - px[i]) - DAMP * vx[i]) * h2;
          vy[i] += (fy[i] + K_HOME * (ry[i] - py[i]) - DAMP * vy[i]) * h2;
          px[i] += vx[i] * h2;
          py[i] += vy[i] * h2;
        }
      }
      let e = 0;
      let off = 0;
      for (let i = 0; i < n; i++) {
        e += vx[i] * vx[i] + vy[i] * vy[i];
        off = Math.max(off, Math.abs(px[i] - rx[i]) + Math.abs(py[i] - ry[i]));
      }
      energy = e / n / (pitch * pitch * 100);
      if (!grab && off < 0.25 && e / n < 1) {
        px.set(rx);
        py.set(ry);
        vx.fill(0);
        vy.fill(0);
        energy = 0;
        maxStretch = 1;
        return false;
      }
      return true;
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const base = pitch * 0.17;
      const g = grab ? grab.i : live;
      ctx.fillStyle = C.ink;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        if (i === g) continue;
        const x = i % COLS;
        const y = Math.floor(i / COLS);
        const l = x > 0 ? Math.hypot(px[i] - px[i - 1], py[i] - py[i - 1]) : pitch;
        const u = y > 0 ? Math.hypot(px[i] - px[i - COLS], py[i] - py[i - COLS]) : pitch;
        const area = (l * u) / (pitch * pitch);
        const r = Math.max(0.5, Math.min(base * 1.8, base / Math.sqrt(area)));
        ctx.moveTo(px[i] + r, py[i]);
        ctx.arc(px[i], py[i], r, 0, Math.PI * 2);
      }
      ctx.fill();
      if (g >= 0) {
        ctx.fillStyle = C.acc;
        ctx.beginPath();
        ctx.arc(px[g], py[g], base * 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = C.soft;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(rx[g], ry[g]);
        ctx.lineTo(px[g], py[g]);
        ctx.stroke();
      }
    };

    const tick = (t: number) => {
      raf = 0;
      const dt = Math.min(0.032, (t - (last || t)) / 1000);
      last = t;
      const moving = step(dt);
      if (!moving && !grab) live = -1;
      draw();
      report();
      if ((moving || grab) && visible) raf = requestAnimationFrame(tick);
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
      for (let i = 0; i < n; i++) {
        rx[i] = ox + (i % COLS) * pitch;
        ry[i] = oy + Math.floor(i / COLS) * pitch;
      }
      px.set(rx);
      py.set(ry);
      vx.fill(0);
      vy.fill(0);
      draw();
    };

    const local = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const place = (i: number, x: number, y: number) => {
      const lim = Math.min(w, h) * 0.22;
      const dx = x - rx[i];
      const dy = y - ry[i];
      const d = Math.hypot(dx, dy);
      const k = d > lim ? (lim + rubber(d - lim, lim)) / d : 1;
      px[i] = rx[i] + dx * k;
      py[i] = ry[i] + dy * k;
    };

    const down = (e: PointerEvent) => {
      if (grab || e.button > 0) return;
      const p = local(e);
      let best = -1;
      let bd = pitch * 2.2;
      for (let i = 0; i < n; i++) {
        if (pinned[i]) continue;
        const d = Math.hypot(px[i] - p.x, py[i] - p.y);
        if (d < bd) {
          bd = d;
          best = i;
        }
      }
      if (best < 0) return;
      cv.setPointerCapture(e.pointerId);
      grab = { id: e.pointerId, i: best, dx: px[best] - p.x, dy: py[best] - p.y, samples: [{ t: e.timeStamp, x: p.x, y: p.y }] };
      vx[best] = 0;
      vy[best] = 0;
      kick();
    };
    const move = (e: PointerEvent) => {
      if (!grab || e.pointerId !== grab.id) return;
      const p = local(e);
      place(grab.i, p.x + grab.dx, p.y + grab.dy);
      grab.samples.push({ t: e.timeStamp, x: p.x, y: p.y });
      while (grab.samples.length > 2 && e.timeStamp - grab.samples[0].t > 80) grab.samples.shift();
      kick();
    };
    const up = (e: PointerEvent) => {
      if (!grab || e.pointerId !== grab.id) return;
      const a = grab.samples[0];
      const b = grab.samples[grab.samples.length - 1];
      const dt = (b.t - a.t) / 1000;
      const still = e.timeStamp - b.t > 90;
      if (!still && dt > 0 && !reduce) {
        vx[grab.i] = Math.max(-3000, Math.min(3000, (b.x - a.x) / dt));
        vy[grab.i] = Math.max(-3000, Math.min(3000, (b.y - a.y) / dt));
      }
      live = grab.i;
      grab = null;
      if (reduce) {
        px.set(rx);
        py.set(ry);
        vx.fill(0);
        vy.fill(0);
        live = -1;
        draw();
        report();
        return;
      }
      kick();
    };
    const key = (e: KeyboardEvent) => {
      const dx = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      const dy = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
      if (!dx && !dy) return;
      e.preventDefault();
      if (e.shiftKey) {
        const x = Math.min(COLS - 2, Math.max(1, (keyNode % COLS) + dx));
        const y = Math.min(ROWS - 2, Math.max(1, Math.floor(keyNode / COLS) + dy));
        keyNode = y * COLS + x;
        live = keyNode;
        draw();
        report();
        return;
      }
      if (reduce) return;
      vx[keyNode] += dx * 1400;
      vy[keyNode] += dy * 1400;
      live = keyNode;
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
      n={37}
      name="Dot Fabric"
      hint="grab the weave · pull and fling"
      formula="F = k(|Δ| − s)·Δ̂ + k₀(r − p) − c·v · r_dot ∝ 1/√area"
      readout={<span ref={out}>stretch 1.00× · node 16,12 · Δ 000px · energy 0.000</span>}
    >
      <canvas ref={ref} tabIndex={0} aria-label="Dot fabric. Arrow keys pluck the selected node, Shift and arrows choose the node." />
    </Frame>
  );
}
