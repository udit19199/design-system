"use client";

import { useRef } from "react";
import Frame from "./Frame";
import { TAU, Velocity, focusRing, local, pad, seeded, useStage, wrap, type Stage } from "./batch-a-stage";

const REV = 1.8;
const RATE = 40;
const LEN = 16;
const DRAG = 1.6;
const COULOMB = 1.2;

const wave = (() => {
  const rnd = seeded(7);
  const n = LEN * RATE;
  const out = new Float32Array(n);
  let s = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const beat = Math.exp(-((t % 0.5) / 0.08));
    s += (rnd() - s) * 0.35;
    out[i] = Math.min(1, 0.18 + 0.45 * s + 0.5 * beat * (Math.floor(t / 4) % 2 ? 1 : 0.6));
  }
  return out;
})();

function setup(s: Stage) {
  const { cv, ctx, tok } = s;
  let theta = 0;
  let omega = 0;
  let pid = -1;
  let prevA = 0;
  const vel = new Velocity();

  const geo = () => {
    const R = Math.min(s.H * 0.3, s.W * 0.28);
    return { cx: s.W / 2, cy: s.H * 0.64, R };
  };
  const at = (cx: number, cy: number, r: number, a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)] as const;
  const timeOf = () => (theta / TAU) * REV;

  const draw = () => {
    const { cx, cy, R } = geo();
    ctx.clearRect(0, 0, s.W, s.H);
    const t = timeOf();

    const top = s.H * 0.07;
    const mid = s.H * 0.2;
    const half = s.H * 0.11;
    const colW = 4;
    const pxPerSec = RATE * colW * 0.5;
    const cols = Math.ceil(s.W / colW) + 2;
    const first = Math.floor(t * RATE * 0.5) - Math.floor(cols / 2);
    const xOf = (i: number) => s.W / 2 + (i / (RATE * 0.5) - t) * pxPerSec;
    for (let c = 0; c < cols; c++) {
      const i = first + c;
      const x = xOf(i);
      if (x < 8 || x > s.W - 8) continue;
      const k = (((i * 2) % wave.length) + wave.length) % wave.length;
      const a = wave[k];
      const rows = Math.max(1, Math.round((a * half) / 4));
      ctx.fillStyle = x < s.W / 2 ? tok.ink3 : tok.ink;
      ctx.globalAlpha = x < s.W / 2 ? 0.55 : 0.9;
      for (let r = -rows; r <= rows; r++) ctx.fillRect(x - 1, mid + r * 4 - 1, 2, 2);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = tok.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(s.W / 2, top - 4);
    ctx.lineTo(s.W / 2, mid + half + 4);
    ctx.stroke();
    ctx.strokeStyle = tok.soft;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(16, mid + half + 10.5);
    ctx.lineTo(s.W - 16, mid + half + 10.5);
    ctx.stroke();

    ctx.fillStyle = tok.line;
    ctx.beginPath();
    ctx.arc(cx, cy + 2, R, 0, TAU);
    ctx.fill();
    ctx.fillStyle = tok.paper;
    ctx.strokeStyle = tok.soft;
    ctx.beginPath();
    ctx.arc(cx, cy + (pid !== -1 ? 2 : 0), R, 0, TAU);
    ctx.fill();
    ctx.stroke();
    const py = cy + (pid !== -1 ? 2 : 0);
    ctx.fillStyle = tok.ink2;
    for (let k = 0; k < 72; k++) {
      const [x, y] = at(cx, py, R * 0.94, theta + (k * TAU) / 72);
      ctx.fillRect(x - 1, y - 1, 2, 2);
    }
    ctx.strokeStyle = tok.line;
    for (let r = 0.42; r < 0.86; r += 0.035) {
      ctx.beginPath();
      ctx.arc(cx, py, R * r, 0, TAU);
      ctx.stroke();
    }
    ctx.fillStyle = tok.bg;
    ctx.strokeStyle = tok.soft;
    ctx.beginPath();
    ctx.arc(cx, py, R * 0.32, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = tok.accent;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(...at(cx, py, R * 0.12, theta));
    ctx.lineTo(...at(cx, py, R * 0.88, theta));
    ctx.stroke();
    ctx.fillStyle = tok.line;
    ctx.beginPath();
    ctx.arc(cx, py, 3, 0, TAU);
    ctx.fill();
    focusRing(s);

    const tt = ((t % LEN) + LEN) % LEN;
    const speed = (omega / TAU) * REV;
    s.say(
      `t ${pad(Math.floor(tt / 60))}:${tt % 60 < 10 ? "0" : ""}${(tt % 60).toFixed(2)} · speed ${(speed >= 0 ? "+" : "−") + Math.abs(speed).toFixed(2).padStart(5)}× · rpm ${Math.abs((omega / TAU) * 60).toFixed(1).padStart(5)}`,
    );
  };

  const step = (dt: number) => {
    const held = pid !== -1;
    if (!held && omega !== 0) {
      const sg = Math.sign(omega);
      omega -= (DRAG * omega + COULOMB * sg) * dt;
      if (Math.sign(omega) !== sg || Math.abs(omega) < 0.05) omega = 0;
      theta += omega * dt;
    }
    return held || omega !== 0;
  };

  const angleAt = (e: PointerEvent) => {
    const q = local(cv, e);
    const { cx, cy } = geo();
    return Math.atan2(q.x - cx, -(q.y - cy));
  };

  cv.addEventListener(
    "pointerdown",
    (e) => {
      if (pid !== -1 || e.button !== 0) return;
      pid = e.pointerId;
      cv.setPointerCapture(pid);
      prevA = angleAt(e);
      omega = 0;
      vel.reset(e.timeStamp, theta);
      s.wake();
    },
    s.on,
  );
  cv.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerId !== pid) return;
      const a = angleAt(e);
      theta += wrap(a - prevA);
      prevA = a;
      vel.push(e.timeStamp, theta);
      omega = vel.get(e.timeStamp);
    },
    s.on,
  );
  const end = (e: PointerEvent, commit: boolean) => {
    if (e.pointerId !== pid) return;
    pid = -1;
    omega = commit && !s.reduce ? vel.get(e.timeStamp) : 0;
    s.wake();
  };
  cv.addEventListener("pointerup", (e) => end(e, true), s.on);
  cv.addEventListener("pointercancel", (e) => end(e, false), s.on);
  cv.addEventListener(
    "keydown",
    (e) => {
      const dir = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      omega = 0;
      theta += dir * (TAU / REV) * (e.shiftKey ? 1 : 0.1);
      s.wake();
    },
    s.on,
  );

  return { step, draw };
}

export default function JogPlatter() {
  const cv = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);
  useStage(cv, out, setup);
  return (
    <Frame
      n={7}
      name="Jog platter"
      hint="scrub the platter · fling to coast · touch to stop"
      formula="t = θ/2π · 1.8 s   ω̇ = −1.6·ω − 1.2·sgn ω"
      readout={<span ref={out}>t 00:00.00 · speed + 0.00× · rpm   0.0</span>}
    >
      <canvas ref={cv} tabIndex={0} role="slider" aria-label="Jog platter, scrubs a 16 second track" aria-valuenow={0} />
    </Frame>
  );
}
