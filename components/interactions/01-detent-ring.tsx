"use client";

import { useRef } from "react";
import Frame from "./Frame";
import { TAU, Velocity, clamp, fix, focusRing, local, pad, rubber, spring, useStage, wrap, type Stage } from "./batch-a-stage";

const N = 24;
const MIN = (-135 * Math.PI) / 180;
const SPAN = (270 * Math.PI) / 180;
const MAX = MIN + SPAN;
const STEP = SPAN / (N - 1);
const DWELL = 0.9;
const { k: K, c: C } = spring(0.3, 0.8);

const notch = (raw: number) => {
  if (raw < MIN) return MIN + rubber(raw - MIN, STEP * 2);
  if (raw > MAX) return MAX + rubber(raw - MAX, STEP * 2);
  const u = (raw - MIN) / STEP;
  return MIN + (u - (DWELL * Math.sin(TAU * u)) / TAU) * STEP;
};
const unnotch = (theta: number) => {
  let lo = MIN - 60;
  let hi = MAX + 60;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (notch(mid) < theta) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
};
const idxOf = (a: number) => clamp(Math.round((a - MIN) / STEP), 0, N - 1);

function setup(s: Stage) {
  const { cv, ctx, tok } = s;
  let theta = MIN + 7 * STEP;
  let omega = 0;
  let target = theta;
  let idx = 7;
  let press = 0;
  let pid = -1;
  let raw = 0;
  let prevA = 0;
  let startTheta = theta;
  const pulse = new Float32Array(N);
  const vel = new Velocity();
  const geo = () => ({ cx: s.W / 2, cy: s.H / 2, R: Math.min(s.W, s.H) * 0.3 });

  const sync = () => {
    const i = idxOf(theta);
    if (i === idx) return;
    pulse[i] = 1;
    idx = i;
    cv.setAttribute("aria-valuenow", String(idx));
  };

  const at = (cx: number, cy: number, r: number, a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)] as const;

  const draw = () => {
    const { cx, cy, R } = geo();
    ctx.clearRect(0, 0, s.W, s.H);
    ctx.lineCap = "round";

    ctx.strokeStyle = tok.soft;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.12, MIN - Math.PI / 2, MAX - Math.PI / 2);
    ctx.stroke();
    ctx.strokeStyle = tok.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.12, MIN - Math.PI / 2, clamp(theta, MIN, MAX) - Math.PI / 2);
    ctx.stroke();

    for (let i = 0; i < N; i++) {
      const a = MIN + i * STEP;
      const major = i % 4 === 0 || i === N - 1;
      ctx.strokeStyle = i === idx ? tok.accent : i < idx ? tok.ink : tok.line;
      ctx.lineWidth = major ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(...at(cx, cy, R * (major ? 1.2 : 1.25), a));
      ctx.lineTo(...at(cx, cy, R * (1.34 + pulse[i] * 0.07), a));
      ctx.stroke();
    }

    ctx.font = `10px ${tok.mono}`;
    ctx.fillStyle = tok.ink3;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("00", ...at(cx, cy, R * 1.5, MIN));
    ctx.fillText(String(N - 1), ...at(cx, cy, R * 1.5, MAX));

    const y = cy + 2 * press;
    ctx.fillStyle = tok.line;
    ctx.beginPath();
    ctx.arc(cx, cy + 2, R * 0.98, 0, TAU);
    ctx.fill();
    ctx.fillStyle = tok.paper;
    ctx.strokeStyle = tok.soft;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, y, R * 0.98, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = tok.ink;
    for (let k = 0; k < 64; k++) {
      const a = theta + (k * TAU) / 64;
      ctx.globalAlpha = 0.12 + 0.55 * Math.max(0, Math.cos(a + Math.PI / 4));
      ctx.beginPath();
      ctx.moveTo(...at(cx, y, R * 0.86, a));
      ctx.lineTo(...at(cx, y, R * 0.97, a));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = tok.soft;
    ctx.beginPath();
    ctx.arc(cx, y, R * 0.55, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = tok.accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(...at(cx, y, R * 0.22, theta));
    ctx.lineTo(...at(cx, y, R * 0.76, theta));
    ctx.stroke();
    focusRing(s);

    const deg = Math.round((theta * 180) / Math.PI);
    s.say(`angle ${String(deg).padStart(4)}° · detent ${pad(idx)}/${N} · ω ${fix(omega, 2, 6)} rad/s`);
  };

  const step = (dt: number) => {
    const held = pid !== -1;
    press += ((held ? 1 : 0) - press) * Math.min(1, dt * 30);
    let fading = false;
    for (let i = 0; i < N; i++) {
      pulse[i] = Math.max(0, pulse[i] - dt * 6);
      if (pulse[i] > 0) fading = true;
    }
    if (!held) {
      const n = Math.ceil(dt * 480);
      const h = dt / n;
      for (let j = 0; j < n; j++) {
        omega += (-K * (theta - target) - C * omega) * h;
        theta += omega * h;
      }
      if (Math.abs(theta - target) < 1e-4 && Math.abs(omega) < 1e-3) {
        theta = target;
        omega = 0;
      }
    }
    sync();
    return held || fading || theta !== target || Math.abs(press - (held ? 1 : 0)) > 0.01;
  };

  const angleAt = (e: PointerEvent) => {
    const p = local(cv, e);
    const { cx, cy, R } = geo();
    const x = p.x - cx;
    const y = p.y - cy;
    return { a: Math.atan2(x, -y), w: Math.min(1, Math.hypot(x, y) / (R * 0.5)) };
  };

  cv.addEventListener(
    "pointerdown",
    (e) => {
      if (pid !== -1 || e.button !== 0) return;
      pid = e.pointerId;
      cv.setPointerCapture(pid);
      prevA = angleAt(e).a;
      startTheta = theta;
      raw = unnotch(theta);
      omega = 0;
      vel.reset(e.timeStamp, raw);
      s.wake();
    },
    s.on,
  );
  cv.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerId !== pid) return;
      const { a, w } = angleAt(e);
      raw += wrap(a - prevA) * w;
      prevA = a;
      theta = notch(raw);
      vel.push(e.timeStamp, raw);
      sync();
    },
    s.on,
  );
  const end = (e: PointerEvent, commit: boolean) => {
    if (e.pointerId !== pid) return;
    pid = -1;
    const v = commit ? vel.get(e.timeStamp) : 0;
    target = MIN + idxOf(theta + v * 0.099) * STEP;
    omega = v;
    if (s.reduce) {
      theta = target;
      omega = 0;
    }
    s.wake();
  };
  cv.addEventListener("pointerup", (e) => end(e, true), s.on);
  cv.addEventListener("pointercancel", (e) => end(e, false), s.on);
  cv.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && pid !== -1) {
        cv.releasePointerCapture(pid);
        pid = -1;
        theta = target = startTheta;
        omega = 0;
        sync();
        s.wake();
        return;
      }
      const big = e.shiftKey ? 4 : 1;
      const next =
        e.key === "ArrowUp" || e.key === "ArrowRight"
          ? idx + big
          : e.key === "ArrowDown" || e.key === "ArrowLeft"
            ? idx - big
            : e.key === "Home"
              ? 0
              : e.key === "End"
                ? N - 1
                : null;
      if (next === null) return;
      e.preventDefault();
      theta = target = MIN + clamp(next, 0, N - 1) * STEP;
      omega = 0;
      sync();
      s.wake();
    },
    s.on,
  );

  return { step, draw };
}

export default function DetentRing() {
  const cv = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);
  useStage(cv, out, setup);
  return (
    <Frame
      n={1}
      name="Detent ring"
      hint="drag around · flick to throw · arrows step"
      formula="θ̂ = θ − 0.9·sin(2πθ/Δ)·Δ/2π   Δ = 270°/23"
      readout={<span ref={out}>angle  -53° · detent 07/24 · ω   0.00 rad/s</span>}
    >
      <canvas
        ref={cv}
        tabIndex={0}
        role="slider"
        aria-label="Detent ring, 24 notches"
        aria-valuemin={0}
        aria-valuemax={N - 1}
        aria-valuenow={7}
      />
    </Frame>
  );
}
