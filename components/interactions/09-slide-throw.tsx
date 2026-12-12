"use client";

import { useRef } from "react";
import Frame from "./Frame";
import { TAU, Velocity, clamp, focusRing, local, rubber, spring, useStage, type Stage } from "./batch-a-stage";

const STOPS = [0, 0.5, 1];
const NAMES = ["LO ", "MID", "HI "];
const MM = 12;
const { k: K, c: C } = spring(0.35, 0.8);

const profile = (u: number) => (1 - Math.cos(TAU * 2 * clamp(u, 0, 1))) / 2;

function setup(s: Stage) {
  const { cv, ctx, tok } = s;
  let u = 0.5;
  let v = 0;
  let target = 0.5;
  let pid = -1;
  let grab = 0;
  let start = u;
  let press = 0;
  const vel = new Velocity();

  const geo = () => {
    const x0 = s.W * 0.2;
    const x1 = s.W * 0.8;
    return { x0, x1, L: x1 - x0, sw: Math.max(54, s.W * 0.16) };
  };
  const nearest = (x: number) => STOPS.reduce((b, p) => (Math.abs(p - x) < Math.abs(b - x) ? p : b), STOPS[0]);
  const engaged = () => STOPS.findIndex((p) => Math.abs(p - u) < 0.06);

  const draw = () => {
    const { x0, x1, L, sw } = geo();
    const X = (q: number) => x0 + q * L;
    ctx.clearRect(0, 0, s.W, s.H);
    ctx.lineCap = "round";
    const on = engaged();

    const py = s.H * 0.3;
    const depth = s.H * 0.06;
    ctx.strokeStyle = tok.ink3;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    for (let q = -0.04; q <= 1.04; q += 0.005) {
      const y = py + depth * (1 - profile(q));
      if (q === -0.04) ctx.moveTo(X(q), y);
      else ctx.lineTo(X(q), y);
    }
    ctx.stroke();
    const bx = X(u);
    const br = 6;
    const by = py + depth * (1 - profile(u)) - br - 1;
    ctx.strokeStyle = tok.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const yy = s.H * 0.12 + ((by - br - s.H * 0.12) * i) / 10;
      ctx.lineTo(bx + (i % 2 ? 4 : -4) * (i > 0 && i < 10 ? 1 : 0), yy);
    }
    ctx.stroke();
    ctx.fillStyle = tok.paper;
    ctx.strokeStyle = tok.ink2;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, TAU);
    ctx.fill();
    ctx.stroke();

    const sy = s.H * 0.55;
    const sh = s.H * 0.12;
    ctx.fillStyle = tok.dark;
    ctx.strokeStyle = tok.soft;
    ctx.fillRect(x0 - sw / 2 - 6, sy - sh / 2 - 6, L + sw + 12, sh + 12);
    ctx.strokeRect(x0 - sw / 2 - 6.5, sy - sh / 2 - 6.5, L + sw + 13, sh + 13);
    ctx.font = `10px ${tok.mono}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    STOPS.forEach((p, i) => {
      ctx.fillStyle = on === i ? tok.accent : tok.ink3;
      ctx.fillText(NAMES[i].trim(), X(p), sy - sh / 2 - 20);
    });

    const sink = 2 * press;
    ctx.fillStyle = tok.line;
    ctx.fillRect(bx - sw / 2, sy - sh / 2 + 2, sw, sh);
    ctx.fillStyle = tok.paper;
    ctx.fillRect(bx - sw / 2, sy - sh / 2 + sink, sw, sh);
    ctx.strokeStyle = tok.soft;
    ctx.strokeRect(bx - sw / 2 + 0.5, sy - sh / 2 + sink + 0.5, sw - 1, sh - 1);
    ctx.strokeStyle = tok.ink3;
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(bx + i * 5, sy - sh / 2 + sink + 6);
      ctx.lineTo(bx + i * 5, sy + sh / 2 + sink - 6);
      ctx.stroke();
    }

    const cy = s.H * 0.82;
    const contacts = [0, 1, 2, 3].map((i) => X(-0.25 + i * 0.5));
    const bridge = [bx - L * 0.25, bx + L * 0.25];
    ctx.strokeStyle = on >= 0 ? tok.accent : tok.ink3;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bridge[0], cy - 7);
    ctx.lineTo(bridge[1], cy - 7);
    ctx.stroke();
    contacts.forEach((x, i) => {
      const live = on >= 0 && (i === on || i === on + 1);
      ctx.fillStyle = live ? tok.accent : tok.bg;
      ctx.strokeStyle = live ? tok.accent : tok.ink3;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, cy, 4, 0, TAU);
      ctx.fill();
      ctx.stroke();
    });
    focusRing(s);

    const mm = u * MM;
    const mms = String(Math.round(v * MM) || 0);
    s.say(`x ${mm.toFixed(2).padStart(5)} mm · pos ${on >= 0 ? NAMES[on] : "—  "} · v ${mms.padStart(5)} mm/s`);
    cv.setAttribute("aria-valuenow", String(on >= 0 ? on : 1));
    cv.setAttribute("aria-valuetext", on >= 0 ? NAMES[on].trim() : "between");
  };

  const step = (dt: number) => {
    const held = pid !== -1;
    press += ((held ? 1 : 0) - press) * Math.min(1, dt * 30);
    if (!held) {
      const n = Math.ceil(dt * 480);
      const h = dt / n;
      for (let i = 0; i < n; i++) {
        v += (-K * (u - target) - C * v) * h;
        u += v * h;
      }
      if (Math.abs(u - target) < 1e-4 && Math.abs(v) < 1e-3) {
        u = target;
        v = 0;
      }
    }
    return held || u !== target || Math.abs(press - (held ? 1 : 0)) > 0.01;
  };

  const uAt = (e: PointerEvent) => {
    const { x0, L } = geo();
    return (local(cv, e).x - x0) / L;
  };
  const shape = (q: number) => {
    const { L } = geo();
    if (q < 0) return rubber(q * L, L * 0.2) / L;
    if (q > 1) return 1 + rubber((q - 1) * L, L * 0.2) / L;
    return q;
  };

  cv.addEventListener(
    "pointerdown",
    (e) => {
      if (pid !== -1 || e.button !== 0) return;
      pid = e.pointerId;
      cv.setPointerCapture(pid);
      const { L, sw } = geo();
      const q = uAt(e);
      grab = Math.abs(q - u) * L < sw / 2 + 10 ? q - u : 0;
      start = u;
      u = shape(q - grab);
      v = 0;
      vel.reset(e.timeStamp, q);
      s.wake();
    },
    s.on,
  );
  cv.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerId !== pid) return;
      const q = uAt(e);
      u = shape(q - grab);
      vel.push(e.timeStamp, q);
      s.wake();
    },
    s.on,
  );
  const end = (e: PointerEvent, commit: boolean) => {
    if (e.pointerId !== pid) return;
    pid = -1;
    v = commit ? vel.get(e.timeStamp) : 0;
    target = commit ? nearest(u + v * 0.099) : start;
    if (s.reduce) {
      u = target;
      v = 0;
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
        u = target = start;
        v = 0;
        s.wake();
        return;
      }
      const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      const i = clamp(STOPS.indexOf(nearest(u)) + d, 0, STOPS.length - 1);
      u = target = STOPS[i];
      v = 0;
      s.wake();
    },
    s.on,
  );

  return { step, draw };
}

export default function SlideThrow() {
  const cv = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);
  useStage(cv, out, setup);
  return (
    <Frame
      n={9}
      name="Slide throw"
      hint="drag or flick the slider · it lands where the throw points"
      formula="x* = nearest(x + v·0.99/(1 − 0.99)/1000)   ζ = 0.8"
      readout={<span ref={out}>x  6.00 mm · pos MID · v     0 mm/s</span>}
    >
      <canvas
        ref={cv}
        tabIndex={0}
        role="slider"
        aria-label="Three-position slide switch"
        aria-valuemin={0}
        aria-valuemax={2}
        aria-valuenow={1}
      />
    </Frame>
  );
}
