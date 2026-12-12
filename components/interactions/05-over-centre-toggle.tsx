"use client";

import { useRef } from "react";
import Frame from "./Frame";
import { clamp, focusRing, local, pad, useStage, type Stage } from "./batch-a-stage";

const STOP = (28 * Math.PI) / 180;
const R = 1;
const D = 1.6;
const L0 = 0.9;
const KS = 5000;
const KF = 1500;
const DAMP = 25;
const BOUNCE = 0.25;

const len = (p: number) => Math.sqrt(R * R + D * D - 2 * R * D * Math.cos(p));
const energy = (p: number) => 0.5 * (L0 - len(p)) ** 2;
const torque = (p: number) => {
  const l = len(p);
  return (KS * (L0 - l) * R * D * Math.sin(p)) / l;
};
const UMAX = energy(0);
const UMIN = energy(STOP);

function setup(s: Stage) {
  const { cv, ctx, tok } = s;
  let phi = -STOP;
  let w = 0;
  let pid = -1;
  let finger = 0;
  let offset = 0;
  let startPhi = phi;
  let flips = 0;
  let on = false;

  const geo = () => {
    const panel = s.H * 0.5;
    return { px: s.W * 0.3, py: panel + 10, panel, Lb: Math.min(s.H * 0.36, s.W * 0.22) };
  };

  const draw = () => {
    const { px, py, panel, Lb } = geo();
    ctx.clearRect(0, 0, s.W, s.H);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.strokeStyle = tok.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(16, panel + 0.5);
    ctx.lineTo(s.W * 0.52, panel + 0.5);
    ctx.stroke();
    for (let x = 22; x < s.W * 0.52; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, panel + 1);
      ctx.lineTo(x - 5, panel + 6);
      ctx.stroke();
    }

    const sx = Math.sin(phi);
    const cy = Math.cos(phi);
    const rr = Lb * 0.36;
    const ex = px - rr * sx;
    const ey = py + rr * cy;
    const ax = px;
    const ay = py + (rr * D) / R;
    ctx.strokeStyle = tok.ink3;
    ctx.lineWidth = 1.25;
    const turns = 9;
    const nx = -(ey - ay);
    const ny = ex - ax;
    const nl = Math.hypot(nx, ny) || 1;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    for (let i = 1; i < turns * 2; i++) {
      const t = i / (turns * 2);
      const side = i % 2 ? 1 : -1;
      ctx.lineTo(ax + (ex - ax) * t + (side * 6 * nx) / nl, ay + (ey - ay) * t + (side * 6 * ny) / nl);
    }
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.fillStyle = tok.ink3;
    ctx.fillRect(ax - 10, ay, 20, 2);

    ctx.fillStyle = tok.paper;
    ctx.strokeStyle = tok.soft;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px - 22, panel);
    ctx.lineTo(px - 15, panel - 18);
    ctx.lineTo(px + 15, panel - 18);
    ctx.lineTo(px + 22, panel);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const tx = px + Lb * sx;
    const ty = py - Lb * cy;
    ctx.strokeStyle = tok.ink2;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.fillStyle = tok.paper;
    ctx.strokeStyle = pid !== -1 ? tok.accent : tok.ink2;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(tx, ty, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = tok.bg;
    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = `10px ${tok.mono}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const lr = Lb + 26;
    ctx.fillStyle = !on ? tok.accent : tok.ink3;
    ctx.fillText("OFF", px - lr * Math.sin(STOP), py - lr * Math.cos(STOP));
    ctx.fillStyle = on ? tok.accent : tok.ink3;
    ctx.fillText("ON", px + lr * Math.sin(STOP), py - lr * Math.cos(STOP));

    const gx0 = s.W * 0.6;
    const gx1 = s.W - 22;
    const gy0 = s.H * 0.28;
    const gy1 = s.H * 0.72;
    const X = (p: number) => gx0 + ((p + STOP) / (2 * STOP)) * (gx1 - gx0);
    const Y = (p: number) => gy1 - ((energy(p) - UMIN) / (UMAX - UMIN)) * (gy1 - gy0);
    ctx.strokeStyle = tok.soft;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(gx0, gy1 + 10.5);
    ctx.lineTo(gx1, gy1 + 10.5);
    ctx.moveTo((gx0 + gx1) / 2 + 0.5, gy0 - 8);
    ctx.lineTo((gx0 + gx1) / 2 + 0.5, gy1 + 14);
    ctx.stroke();
    ctx.fillStyle = tok.ink2;
    for (let i = 0; i <= 48; i++) {
      const p = -STOP + (i / 48) * 2 * STOP;
      ctx.beginPath();
      ctx.arc(X(p), Y(p), 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    const bp = clamp(phi, -STOP, STOP);
    ctx.fillStyle = tok.accent;
    ctx.beginPath();
    ctx.arc(X(bp), Y(bp) - 6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = tok.ink3;
    ctx.fillText("U(θ)", (gx0 + gx1) / 2, gy0 - 20);
    ctx.fillText("−28°", gx0, gy1 + 24);
    ctx.fillText("+28°", gx1, gy1 + 24);
    focusRing(s);

    const deg = (phi * 180) / Math.PI;
    const u = (energy(bp) - UMIN) / (UMAX - UMIN);
    s.say(`θ ${(deg >= 0 ? "+" : "−") + Math.abs(deg).toFixed(1).padStart(4)}° · U ${u.toFixed(2)} · ${on ? "ON " : "OFF"} · flips ${pad(flips, 3)}`);
  };

  const settle = (next: boolean) => {
    if (next !== on) {
      on = next;
      flips++;
      cv.setAttribute("aria-checked", String(on));
    }
  };

  const step = (dt: number) => {
    const held = pid !== -1;
    const n = Math.ceil(dt * 2000);
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      let a = torque(phi) - DAMP * w;
      if (held) a += KF * (finger - phi);
      w += a * h;
      phi += w * h;
      if (phi > STOP) {
        phi = STOP;
        w = w > 0 ? -w * BOUNCE : w;
      } else if (phi < -STOP) {
        phi = -STOP;
        w = w < 0 ? -w * BOUNCE : w;
      }
    }
    if (phi >= STOP - 1e-3) settle(true);
    if (phi <= -STOP + 1e-3) settle(false);
    const rest = Math.abs(w) < 0.02 && Math.abs(Math.abs(phi) - STOP) < 1e-3;
    if (rest && !held) w = 0;
    return held || !rest;
  };

  const angleAt = (e: PointerEvent) => {
    const p = local(cv, e);
    const { px, py } = geo();
    return clamp(Math.atan2(p.x - px, -(p.y - py)), -0.9, 0.9);
  };

  cv.addEventListener(
    "pointerdown",
    (e) => {
      if (pid !== -1 || e.button !== 0) return;
      pid = e.pointerId;
      cv.setPointerCapture(pid);
      offset = phi - angleAt(e);
      startPhi = phi;
      finger = phi;
      s.wake();
    },
    s.on,
  );
  cv.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerId !== pid) return;
      finger = angleAt(e) + offset;
      s.wake();
    },
    s.on,
  );
  const end = (e: PointerEvent) => {
    if (e.pointerId !== pid) return;
    pid = -1;
    if (s.reduce) {
      phi = phi >= 0 ? STOP : -STOP;
      w = 0;
    }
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
        phi = startPhi;
        w = 0;
        s.wake();
        return;
      }
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      if (e.repeat) return;
      phi = on ? -STOP : STOP;
      w = 0;
      settle(!on);
      s.wake();
    },
    s.on,
  );

  return { step, draw };
}

export default function OverCentreToggle() {
  const cv = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);
  useStage(cv, out, setup);
  return (
    <Frame
      n={5}
      name="Over-centre toggle"
      hint="push the bat past centre · space flips"
      formula="τ = k(L₀ − ℓ)·rD·sin θ / ℓ   ℓ² = r² + D² − 2rD·cos θ"
      readout={<span ref={out}>θ −28.0° · U 0.00 · OFF · flips 000</span>}
    >
      <canvas ref={cv} tabIndex={0} role="switch" aria-label="Over-centre toggle" aria-checked={false} />
    </Frame>
  );
}
