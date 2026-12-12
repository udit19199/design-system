"use client";

import { useRef } from "react";
import Frame from "./Frame";
import { clamp, focusRing, local, pad, useStage, type Stage } from "./batch-a-stage";

const GX = 32;
const GY = 24;
const C2 = 260;
const RESTORE = 90;
const DAMP = 7;
const LOAD = 260;
const SIGMA = 2.2;
const RAMP = 0.8;

function setup(s: Stage) {
  const { cv, ctx, tok } = s;
  const h = new Float32Array(GX * GY);
  const hv = new Float32Array(GX * GY);
  let pid = -1;
  let key = false;
  let cx = GX / 2;
  let cy = GY / 2;
  let p = 0;
  let real = -1;
  let held = 0;
  let hits = 0;
  let peak = 0;

  const geo = () => {
    const m = 22;
    return { x0: m, y0: m, w: s.W - 2 * m, h: s.H - 2 * m };
  };
  const pressing = () => pid !== -1 || key;

  const draw = () => {
    const g = geo();
    ctx.clearRect(0, 0, s.W, s.H);
    const sink = Math.min(2, p * 2.5);
    ctx.fillStyle = tok.line;
    ctx.fillRect(g.x0, g.y0 + 2, g.w, g.h);
    ctx.fillStyle = tok.paper;
    ctx.fillRect(g.x0, g.y0 + sink, g.w, g.h);
    ctx.strokeStyle = tok.soft;
    ctx.lineWidth = 1;
    ctx.strokeRect(g.x0 + 0.5, g.y0 + sink + 0.5, g.w - 1, g.h - 1);

    const dx = g.w / (GX + 1);
    const dy = g.h / (GY + 1);
    for (let j = 0; j < GY; j++) {
      for (let i = 0; i < GX; i++) {
        const z = h[j * GX + i];
        const x = g.x0 + (i + 1) * dx;
        const y = g.y0 + sink + (j + 1) * dy - z * dy * 0.6;
        const deep = -z;
        ctx.fillStyle = deep > 0.35 ? tok.accent : tok.ink;
        ctx.globalAlpha = clamp(0.28 + Math.abs(z) * 0.9, 0.28, 1);
        const r = clamp(1.1 + deep * 0.9, 0.6, 2.6);
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    }
    ctx.globalAlpha = 1;
    if (pressing() || p > 0.01) {
      const x = g.x0 + (cx + 1) * dx;
      const y = g.y0 + sink + (cy + 1) * dy;
      ctx.strokeStyle = tok.accent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 6 + p * Math.min(dx, dy) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    focusRing(s);

    const ux = clamp(cx / (GX - 1), 0, 1);
    const uy = clamp(1 - cy / (GY - 1), 0, 1);
    s.say(`x ${ux.toFixed(2)} · y ${uy.toFixed(2)} · p ${p.toFixed(2)} · peak ${peak.toFixed(2)} · hits ${pad(hits, 3)}`);
  };

  const step = (dt: number) => {
    const on = pressing();
    if (on) held += dt;
    const goal = on ? (real >= 0 ? real : 0.35 + 0.65 * Math.min(1, held / RAMP)) : 0;
    p = on ? goal : Math.max(0, p - dt * 12);
    peak = Math.max(peak, p);

    if (s.reduce) {
      for (let j = 0; j < GY; j++)
        for (let i = 0; i < GX; i++) {
          const d2 = (i - cx) ** 2 + (j - cy) ** 2;
          h[j * GX + i] = -((p * LOAD) / RESTORE) * Math.exp(-d2 / (2 * SIGMA * SIGMA)) * 0.25;
          hv[j * GX + i] = 0;
        }
      return on || p > 0;
    }

    const n = Math.ceil(dt * 1000);
    const st = dt / n;
    let energy = 0;
    for (let k = 0; k < n; k++) {
      energy = 0;
      for (let j = 0; j < GY; j++) {
        for (let i = 0; i < GX; i++) {
          const id = j * GX + i;
          const z = h[id];
          const l = (i > 0 ? h[id - 1] : 0) + (i < GX - 1 ? h[id + 1] : 0) + (j > 0 ? h[id - GX] : 0) + (j < GY - 1 ? h[id + GX] : 0) - 4 * z;
          let a = C2 * l - RESTORE * z - DAMP * hv[id];
          if (p > 0) {
            const d2 = (i - cx) ** 2 + (j - cy) ** 2;
            if (d2 < 36) a -= p * LOAD * Math.exp(-d2 / (2 * SIGMA * SIGMA));
          }
          hv[id] += a * st;
          energy += z * z + hv[id] * hv[id] * 1e-3;
        }
      }
      for (let id = 0; id < h.length; id++) h[id] += hv[id] * st;
    }
    if (!on && p === 0 && energy < 1e-5) {
      h.fill(0);
      hv.fill(0);
      return false;
    }
    return true;
  };

  const place = (e: PointerEvent) => {
    const g = geo();
    const q = local(cv, e);
    cx = clamp(((q.x - g.x0) / g.w) * (GX + 1) - 1, 0, GX - 1);
    cy = clamp(((q.y - g.y0) / g.h) * (GY + 1) - 1, 0, GY - 1);
    real = e.pointerType !== "mouse" && e.pressure > 0 && e.pressure !== 0.5 ? e.pressure : -1;
  };

  const strike = () => {
    held = 0;
    peak = 0;
    hits++;
    s.wake();
  };

  cv.addEventListener(
    "pointerdown",
    (e) => {
      if (pid !== -1 || e.button !== 0) return;
      pid = e.pointerId;
      cv.setPointerCapture(pid);
      place(e);
      strike();
    },
    s.on,
  );
  cv.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerId !== pid) return;
      place(e);
      s.wake();
    },
    s.on,
  );
  const end = (e: PointerEvent) => {
    if (e.pointerId !== pid) return;
    pid = -1;
    s.wake();
  };
  cv.addEventListener("pointerup", end, s.on);
  cv.addEventListener("pointercancel", end, s.on);
  cv.addEventListener(
    "keydown",
    (e) => {
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      if (e.repeat || key) return;
      key = true;
      real = -1;
      strike();
    },
    s.on,
  );
  cv.addEventListener(
    "keyup",
    (e) => {
      if (e.key !== " " && e.key !== "Enter") return;
      key = false;
      s.wake();
    },
    s.on,
  );

  return { step, draw };
}

export default function PressurePad() {
  const cv = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);
  useStage(cv, out, setup);
  return (
    <Frame
      n={10}
      name="Pressure pad"
      hint="press and hold to load · slide while down · let go"
      formula="ḧ = c²∇²h − kh − γḣ − p·e^(−r²/2σ²)   p ← 0.35 + 0.65·t/0.8s"
      readout={<span ref={out}>x 0.50 · y 0.50 · p 0.00 · peak 0.00 · hits 000</span>}
    >
      <canvas ref={cv} tabIndex={0} role="button" aria-label="Pressure pad" />
    </Frame>
  );
}
