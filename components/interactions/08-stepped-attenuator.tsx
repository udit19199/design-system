"use client";

import { useRef } from "react";
import Frame from "./Frame";
import { TAU, clamp, focusRing, local, pad, rubber, spring, useStage, type Stage } from "./batch-a-stage";

const N = 24;
const MIN = (-150 * Math.PI) / 180;
const STEP = ((300 / (N - 1)) * Math.PI) / 180;
const PX = 18;
const LEAN = 0.38;
const { k: K, c: C } = spring(0.09, 0.55);

const dbOf = (i: number) => (i === 0 ? -Infinity : -2 * (N - 1 - i));
const gainOf = (i: number) => (i === 0 ? 0 : 10 ** (dbOf(i) / 20));

function setup(s: Stage) {
  const { cv, ctx, tok } = s;
  let idx = 17;
  let pos = idx;
  let v = 0;
  let lean = 0;
  let pid = -1;
  let y0 = 0;
  let from = idx;
  let flash = 0;

  const geo = () => {
    const R = Math.min(s.W * 0.2, s.H * 0.32);
    return { cx: s.W * 0.28, cy: s.H * 0.53, R };
  };
  const at = (cx: number, cy: number, r: number, a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)] as const;

  const draw = () => {
    const { cx, cy, R } = geo();
    ctx.clearRect(0, 0, s.W, s.H);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.strokeStyle = tok.ink3;
    ctx.lineWidth = 1;
    for (let i = 1; i < N - 1; i++) {
      const [x0, y0p] = at(cx, cy, R, MIN + i * STEP);
      const [x1, y1p] = at(cx, cy, R, MIN + (i + 1) * STEP);
      const len = Math.hypot(x1 - x0, y1p - y0p);
      const ux = (x1 - x0) / len;
      const uy = (y1p - y0p) / len;
      ctx.beginPath();
      ctx.moveTo(x0, y0p);
      const zig = 6;
      for (let z = 1; z < zig; z++) {
        const t = 0.2 + (0.6 * z) / zig;
        const side = z % 2 ? 3 : -3;
        ctx.lineTo(x0 + ux * len * t - uy * side, y0p + uy * len * t + ux * side);
      }
      ctx.lineTo(x1, y1p);
      ctx.stroke();
    }

    for (let i = 0; i < N; i++) {
      const a = MIN + i * STEP;
      const [x, y] = at(cx, cy, R, a);
      const live = i === idx;
      ctx.fillStyle = live ? tok.accent : i < idx ? tok.ink : tok.bg;
      ctx.strokeStyle = live ? tok.accent : tok.ink3;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, live ? 4 + flash * 3 : 3, 0, TAU);
      ctx.fill();
      ctx.stroke();
      if (i % 4 === 3 || i === 0) {
        ctx.font = `10px ${tok.mono}`;
        ctx.fillStyle = tok.ink3;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(i === 0 ? "off" : String(dbOf(i)), ...at(cx, cy, R * 1.22, a));
      }
    }

    const wa = MIN + (pos + lean) * STEP;
    ctx.fillStyle = tok.line;
    ctx.beginPath();
    ctx.arc(cx, cy + 2, R * 0.34, 0, TAU);
    ctx.fill();
    ctx.fillStyle = tok.paper;
    ctx.strokeStyle = tok.soft;
    ctx.beginPath();
    ctx.arc(cx, cy + (pid !== -1 ? 2 : 0), R * 0.34, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = tok.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(...at(cx, cy, R * 0.34, wa));
    ctx.lineTo(...at(cx, cy, R * 0.92, wa));
    ctx.stroke();
    ctx.strokeStyle = tok.accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(...at(cx, cy + (pid !== -1 ? 2 : 0), R * 0.08, wa));
    ctx.lineTo(...at(cx, cy + (pid !== -1 ? 2 : 0), R * 0.3, wa));
    ctx.stroke();

    const x0 = s.W * 0.6;
    const x1 = s.W - 20;
    const rows = [
      { y: s.H * 0.32, g: 1, label: "in" },
      { y: s.H * 0.7, g: gainOf(idx), label: "out" },
    ];
    const amp = s.H * 0.13;
    for (const row of rows) {
      ctx.strokeStyle = tok.soft;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x0, row.y + 0.5);
      ctx.lineTo(x1, row.y + 0.5);
      ctx.stroke();
      ctx.fillStyle = row.label === "out" ? tok.accent : tok.ink3;
      for (let x = x0; x <= x1; x += 3) {
        const ph = ((x - x0) / (x1 - x0)) * TAU * 2.5;
        ctx.fillRect(x - 1, row.y - Math.sin(ph) * amp * row.g - 1, 2, 2);
      }
      ctx.font = `10px ${tok.mono}`;
      ctx.fillStyle = tok.ink3;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(row.label, x0, row.y - amp - 10);
    }
    focusRing(s);

    const db = dbOf(idx);
    s.say(`step ${pad(idx)}/${N - 1} · ${db === -Infinity ? "  -∞" : String(db).padStart(4)} dB · gain ${gainOf(idx).toFixed(3)}`);
    cv.setAttribute("aria-valuenow", String(idx));
    cv.setAttribute("aria-valuetext", db === -Infinity ? "off" : `${db} dB`);
  };

  const step = (dt: number) => {
    flash = Math.max(0, flash - dt * 5);
    if (s.reduce) {
      pos = idx;
      v = 0;
    } else {
      const n = Math.ceil(dt * 600);
      const h = dt / n;
      for (let i = 0; i < n; i++) {
        v += (-K * (pos - idx) - C * v) * h;
        pos += v * h;
      }
      if (Math.abs(pos - idx) < 1e-3 && Math.abs(v) < 1e-2) {
        pos = idx;
        v = 0;
      }
    }
    return pid !== -1 || pos !== idx || flash > 0;
  };

  const set = (next: number) => {
    if (next === idx) return false;
    idx = next;
    flash = 1;
    return true;
  };

  cv.addEventListener(
    "pointerdown",
    (e) => {
      if (pid !== -1 || e.button !== 0) return;
      pid = e.pointerId;
      cv.setPointerCapture(pid);
      y0 = local(cv, e).y;
      from = idx;
      s.wake();
    },
    s.on,
  );
  cv.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerId !== pid) return;
      const acc = from + (y0 - local(cv, e).y) / PX;
      const c = clamp(acc, 0, N - 1);
      const before = lean;
      const snapped = set(Math.round(c));
      const over = acc - c;
      lean = clamp(c - idx, -0.5, 0.5) * LEAN + (over ? rubber(over, 1) * 0.3 : 0);
      if (snapped) pos += before - lean;
      s.wake();
    },
    s.on,
  );
  const end = (e: PointerEvent) => {
    if (e.pointerId !== pid) return;
    pid = -1;
    pos += lean;
    lean = 0;
    s.wake();
  };
  cv.addEventListener("pointerup", end, s.on);
  cv.addEventListener("pointercancel", end, s.on);
  cv.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && pid !== -1) {
        cv.releasePointerCapture(pid);
        pid = -1;
        lean = 0;
        idx = pos = from;
        v = 0;
        s.wake();
        return;
      }
      const d = e.key === "ArrowUp" || e.key === "ArrowRight" ? 1 : e.key === "ArrowDown" || e.key === "ArrowLeft" ? -1 : 0;
      const next = d ? idx + d * (e.shiftKey ? 4 : 1) : e.key === "Home" ? 0 : e.key === "End" ? N - 1 : null;
      if (next === null) return;
      e.preventDefault();
      idx = pos = clamp(next, 0, N - 1);
      v = 0;
      s.wake();
    },
    s.on,
  );

  return { step, draw };
}

export default function SteppedAttenuator() {
  const cv = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);
  useStage(cv, out, setup);
  return (
    <Frame
      n={8}
      name="Stepped attenuator"
      hint="drag up or down · the wiper leans, then snaps"
      formula="out = in · 10^(−2(23 − k)/20)   18 px per step"
      readout={<span ref={out}>step 17/23 ·  -12 dB · gain 0.251</span>}
    >
      <canvas
        ref={cv}
        tabIndex={0}
        role="slider"
        aria-label="Stepped attenuator, 24 positions"
        aria-valuemin={0}
        aria-valuemax={N - 1}
        aria-valuenow={17}
      />
    </Frame>
  );
}
