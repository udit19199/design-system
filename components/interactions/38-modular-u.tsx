"use client";

import { useEffect, useRef } from "react";
import Frame from "./Frame";

const GW = 7;
const GH = 9;
const SUBDIV = 4;
const W_MIN = 1;
const W_MAX = 3;
const R_MIN = 0;
const R_MAX = 3.5;
const PX_PER_UNIT = 48;

type Axis = { v: number; vel: number; target: number; min: number; max: number };

const rubber = (over: number, dim: number) => Math.sign(over) * (1 - 1 / ((Math.abs(over) * 0.55) / dim + 1)) * dim;
const band = (a: Axis, raw: number) => (raw > a.max ? a.max + rubber(raw - a.max, 1) : raw < a.min ? a.min + rubber(raw - a.min, 1) : raw);
const snap = (v: number, a: Axis) => Math.min(a.max, Math.max(a.min, Math.round(v * 2) / 2));

const inRounded = (x: number, y: number, x0: number, x1: number, y1: number, r: number) => {
  if (x < x0 || x > x1 || y > y1) return false;
  if (y > y1 - r) {
    if (x < x0 + r) return Math.hypot(x - (x0 + r), y - (y1 - r)) <= r;
    if (x > x1 - r) return Math.hypot(x - (x1 - r), y - (y1 - r)) <= r;
  }
  return true;
};

export default function ModularU() {
  const ref = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const css = getComputedStyle(cv);
    const col = (n: string) => css.getPropertyValue(n).trim();
    const C = { ink: col("--ink"), ink3: col("--ink-3"), line: col("--line"), soft: col("--line-soft"), acc: col("--accent") };
    const mono = col("--plex");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const wt: Axis = { v: 2, vel: 0, target: 2, min: W_MIN, max: W_MAX };
    const rd: Axis = { v: 2, vel: 0, target: 2, min: R_MIN, max: R_MAX };
    let w = 0;
    let h = 0;
    let u = 0;
    let gx = 0;
    let gy = 0;
    let ink = 0;
    let drag: { id: number; x0: number; y0: number; w0: number; r0: number; samples: { t: number; w: number; r: number }[] } | null = null;
    let raf = 0;
    let last = 0;
    let visible = true;

    const report = () => {
      out.current!.textContent = `wght ${wt.v.toFixed(2)}u · round ${rd.v.toFixed(2)}u · ink ${(ink * 100).toFixed(1).padStart(4, "0")}% · detent ${snap(wt.v, wt).toFixed(1)}/${snap(rd.v, rd).toFixed(1)}`;
    };

    const inside = (x: number, y: number) => {
      const sw = Math.max(0.2, wt.v);
      const r = Math.max(0, Math.min(GW / 2, rd.v));
      if (!inRounded(x, y, 0, GW, GH, r)) return false;
      return !inRounded(x, y, sw, GW - sw, GH - sw, Math.max(0, Math.min((GW - 2 * sw) / 2, r - sw)));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = C.soft;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i <= GW; i++) {
        ctx.moveTo(Math.round(gx + i * u) + 0.5, gy);
        ctx.lineTo(Math.round(gx + i * u) + 0.5, gy + GH * u);
      }
      for (let j = 0; j <= GH; j++) {
        ctx.moveTo(gx, Math.round(gy + j * u) + 0.5);
        ctx.lineTo(gx + GW * u, Math.round(gy + j * u) + 0.5);
      }
      ctx.stroke();
      const n = SUBDIV;
      const p = u / n;
      const cols = GW * n;
      const rows = GH * n;
      const grid = new Uint8Array(cols * rows);
      let count = 0;
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++)
          if (inside((i + 0.5) / n, (j + 0.5) / n)) {
            grid[j * cols + i] = 1;
            count++;
          }
      ink = count / grid.length;
      const edge = (i: number, j: number) => i === 0 || j === 0 || i === cols - 1 || j === rows - 1 || !grid[j * cols + i - 1] || !grid[j * cols + i + 1] || !grid[(j - 1) * cols + i] || !grid[(j + 1) * cols + i];
      const live = drag !== null || Math.abs(wt.v - wt.target) > 0.01 || Math.abs(rd.v - rd.target) > 0.01;
      const layer = (style: string, test: (i: number, j: number) => boolean, rad: number) => {
        ctx.fillStyle = style;
        ctx.beginPath();
        for (let j = 0; j < rows; j++)
          for (let i = 0; i < cols; i++) {
            if (!test(i, j)) continue;
            const x = gx + (i + 0.5) * p;
            const y = gy + (j + 0.5) * p;
            ctx.moveTo(x + rad, y);
            ctx.arc(x, y, rad, 0, Math.PI * 2);
          }
        ctx.fill();
      };
      layer(C.soft, (i, j) => !grid[j * cols + i], p * 0.12);
      layer(C.ink, (i, j) => grid[j * cols + i] === 1 && !(live && edge(i, j)), p * 0.4);
      if (live) layer(C.acc, (i, j) => grid[j * cols + i] === 1 && edge(i, j), p * 0.4);

      const rail = (x0: number, y0: number, len: number, a: Axis, vertical: boolean, label: string) => {
        const pos = (v: number) => ((v - a.min) / (a.max - a.min)) * len;
        ctx.strokeStyle = C.line;
        ctx.beginPath();
        for (let v = a.min; v <= a.max + 1e-6; v += 0.5) {
          const q = pos(v);
          const major = Math.abs(v - Math.round(v)) < 1e-6;
          if (vertical) {
            ctx.moveTo(x0, y0 + len - q);
            ctx.lineTo(x0 + (major ? 7 : 4), y0 + len - q);
          } else {
            ctx.moveTo(x0 + q, y0);
            ctx.lineTo(x0 + q, y0 + (major ? 7 : 4));
          }
        }
        ctx.stroke();
        const q = pos(a.v);
        ctx.fillStyle = live ? C.acc : C.ink;
        if (vertical) ctx.fillRect(x0 - 3, y0 + len - q - 1.5, 12, 3);
        else ctx.fillRect(x0 + q - 1.5, y0 - 3, 3, 12);
        ctx.fillStyle = C.ink3;
        ctx.font = `9px ${mono}`;
        ctx.textBaseline = "top";
        if (vertical) ctx.fillText(label, x0 - 2, y0 + len + 8);
        else ctx.fillText(label, x0 + len + 8, y0 - 1);
      };
      rail(gx + GW * u + u * 0.8, gy, GH * u, wt, true, "wght ↕");
      rail(gx, gy + GH * u + u * 0.5, GW * u, rd, false, "round ↔");
    };

    const step = (t: number) => {
      const dt = Math.min(0.032, (t - (last || t)) / 1000);
      last = t;
      let moving = false;
      for (const a of [wt, rd]) {
        if (reduce) {
          a.v = a.target;
          a.vel = 0;
          continue;
        }
        const k = 260;
        a.vel += (k * (a.target - a.v) - 2 * 0.82 * Math.sqrt(k) * a.vel) * dt;
        a.v += a.vel * dt;
        if (Math.abs(a.target - a.v) > 0.002 || Math.abs(a.vel) > 0.01) moving = true;
        else {
          a.v = a.target;
          a.vel = 0;
        }
      }
      return moving;
    };

    const tick = (t: number) => {
      raf = 0;
      const moving = drag ? false : step(t);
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
      u = Math.min((h * 0.74) / GH, (w * 0.56) / GW);
      gx = Math.round((w - GW * u) / 2 - u * 0.4);
      gy = Math.round((h - GH * u) / 2 - u * 0.35);
      draw();
    };

    const down = (e: PointerEvent) => {
      if (drag || e.button > 0) return;
      cv.setPointerCapture(e.pointerId);
      wt.vel = 0;
      rd.vel = 0;
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, w0: wt.v, r0: rd.v, samples: [{ t: e.timeStamp, w: wt.v, r: rd.v }] };
      kick();
    };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const rawW = drag.w0 - (e.clientY - drag.y0) / PX_PER_UNIT;
      const rawR = drag.r0 + (e.clientX - drag.x0) / PX_PER_UNIT;
      wt.v = wt.target = band(wt, rawW);
      rd.v = rd.target = band(rd, rawR);
      drag.samples.push({ t: e.timeStamp, w: wt.v, r: rd.v });
      while (drag.samples.length > 2 && e.timeStamp - drag.samples[0].t > 80) drag.samples.shift();
      kick();
    };
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const a = drag.samples[0];
      const b = drag.samples[drag.samples.length - 1];
      const dt = (b.t - a.t) / 1000;
      const still = e.timeStamp - b.t > 90;
      const vw = !still && dt > 0 ? (b.w - a.w) / dt : 0;
      const vr = !still && dt > 0 ? (b.r - a.r) / dt : 0;
      wt.vel = vw;
      rd.vel = vr;
      wt.target = snap(wt.v + vw * 0.08, wt);
      rd.target = snap(rd.v + vr * 0.08, rd);
      drag = null;
      kick();
    };
    const key = (e: KeyboardEvent) => {
      const d = e.shiftKey ? 1 : 0.5;
      if (e.key === "ArrowUp") wt.target = Math.min(wt.max, snap(wt.target, wt) + d);
      else if (e.key === "ArrowDown") wt.target = Math.max(wt.min, snap(wt.target, wt) - d);
      else if (e.key === "ArrowRight") rd.target = Math.min(rd.max, snap(rd.target, rd) + d);
      else if (e.key === "ArrowLeft") rd.target = Math.max(rd.min, snap(rd.target, rd) - d);
      else return;
      e.preventDefault();
      wt.v = wt.target;
      rd.v = rd.target;
      wt.vel = rd.vel = 0;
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
    cv.addEventListener("keydown", key);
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
      n={38}
      name="Modular U"
      hint="drag ↕ weight · drag ↔ round · let go to click in"
      formula="U = R(0,7,9,r) − R(w,7−w,9−w,r−w) · detent 0.5u, ζ 0.82"
      readout={<span ref={out}>wght 2.00u · round 2.00u · ink 00.0% · detent 2.0/2.0</span>}
    >
      <canvas ref={ref} tabIndex={0} aria-label="Modular letter U. Up and Down change the weight, Left and Right change the rounding." />
    </Frame>
  );
}
