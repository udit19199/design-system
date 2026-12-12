"use client";

import { useRef } from "react";
import Frame from "./Frame";
import { TAU, Velocity, focusRing, local, useStage, wrap, type Stage } from "./batch-a-stage";

const PPR = 24;
const QUAD = TAU / (PPR * 4);
const DRAG = 0.35;
const COULOMB = 0.6;
const WINDOW = 1.2;

function setup(s: Stage) {
  const { cv, ctx, tok } = s;
  let theta = 0;
  let omega = 0;
  let pid = -1;
  let prevA = 0;
  let clock = 0;
  let quiet = 0;
  const hist: [number, number][] = [[0, 0]];
  const vel = new Velocity();

  const geo = () => {
    const R = Math.min(s.W * 0.19, s.H * 0.3);
    return { cx: s.W * 0.29, cy: s.H * 0.5, R };
  };
  const at = (cx: number, cy: number, r: number, a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)] as const;
  const count = () => Math.floor(theta / QUAD);

  const sample = (t: number) => {
    if (t >= hist[hist.length - 1][0]) return hist[hist.length - 1][1];
    let i = hist.length - 1;
    while (i > 0 && hist[i - 1][0] > t) i--;
    if (i === 0) return hist[0][1];
    const [t0, a0] = hist[i - 1];
    const [t1, a1] = hist[i];
    return a0 + ((a1 - a0) * (t - t0)) / (t1 - t0 || 1);
  };

  const draw = () => {
    const { cx, cy, R } = geo();
    ctx.clearRect(0, 0, s.W, s.H);
    ctx.lineCap = "butt";

    const rd = R * 1.16;
    ctx.lineWidth = R * 0.1;
    ctx.strokeStyle = tok.line;
    ctx.beginPath();
    ctx.arc(cx, cy, rd, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = tok.ink2;
    for (let i = 0; i < PPR; i++) {
      const a0 = theta + (i * TAU) / PPR - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, rd, a0, a0 + Math.PI / PPR);
      ctx.stroke();
    }
    const A = Math.sin(-PPR * theta) > 0;
    const B = Math.cos(PPR * theta) > 0;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    const sensor = (a: number, on: boolean) => {
      ctx.strokeStyle = on ? tok.accent : tok.ink3;
      ctx.beginPath();
      ctx.moveTo(...at(cx, cy, rd + R * 0.1, a));
      ctx.lineTo(...at(cx, cy, rd + R * 0.2, a));
      ctx.stroke();
    };
    sensor(0, A);
    sensor(Math.PI / (2 * PPR) + (TAU / PPR) * 2, B);

    ctx.fillStyle = tok.paper;
    ctx.strokeStyle = tok.soft;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = tok.line;
    for (let r = 0.2; r < 0.95; r += 0.12) {
      ctx.beginPath();
      ctx.arc(cx, cy, R * r, 0, TAU);
      ctx.stroke();
    }
    const [dx, dy] = at(cx, cy, R * 0.62, theta);
    ctx.fillStyle = tok.bg;
    ctx.strokeStyle = pid !== -1 ? tok.accent : tok.ink2;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(dx, dy, R * 0.17, 0, TAU);
    ctx.fill();
    ctx.stroke();

    const x0 = s.W * 0.56;
    const x1 = s.W - 18;
    const lanes = [
      { y: s.H * 0.36, label: "A", f: (a: number) => Math.sin(-PPR * a) > 0 },
      { y: s.H * 0.64, label: "B", f: (a: number) => Math.cos(PPR * a) > 0 },
    ];
    const amp = s.H * 0.07;
    ctx.font = `10px ${tok.mono}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "right";
    for (const lane of lanes) {
      ctx.fillStyle = tok.ink3;
      ctx.fillText(lane.label, x0 - 8, lane.y);
      ctx.strokeStyle = tok.soft;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x0, lane.y + amp);
      ctx.lineTo(x1, lane.y + amp);
      ctx.stroke();
      ctx.strokeStyle = tok.ink;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      let prev: boolean | null = null;
      for (let x = x0; x <= x1; x += 1) {
        const t = clock - ((x1 - x) / (x1 - x0)) * WINDOW;
        const on = lane.f(sample(t));
        const y = on ? lane.y - amp : lane.y + amp;
        if (prev === null) ctx.moveTo(x, y);
        else if (on !== prev) {
          ctx.lineTo(x, prev ? lane.y - amp : lane.y + amp);
          ctx.lineTo(x, y);
        } else ctx.lineTo(x, y);
        prev = on;
      }
      ctx.stroke();
    }
    ctx.strokeStyle = tok.accent;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x1 + 0.5, s.H * 0.24);
    ctx.lineTo(x1 + 0.5, s.H * 0.76);
    ctx.stroke();
    ctx.fillStyle = tok.ink3;
    ctx.textAlign = "left";
    ctx.fillText(`-${WINDOW.toFixed(1)} s`, x0, s.H * 0.84);
    ctx.textAlign = "right";
    ctx.fillText("now", x1, s.H * 0.84);
    focusRing(s);

    const c = count();
    const rpm = (omega / TAU) * 60;
    s.say(
      `count ${(c < 0 ? "-" : "+") + String(Math.abs(c)).padStart(4, "0")} · rpm ${rpm.toFixed(1).padStart(6)} · ${omega > 0.05 ? "cw " : omega < -0.05 ? "ccw" : "—  "}`,
    );
  };

  const step = (dt: number) => {
    clock += dt;
    const held = pid !== -1;
    if (!held && omega !== 0) {
      const sgn = Math.sign(omega);
      omega -= (DRAG * omega + COULOMB * sgn) * dt;
      if (Math.sign(omega) !== sgn || Math.abs(omega) < 0.04) omega = 0;
      theta += omega * dt;
    }
    if (held || omega !== 0) quiet = clock;
    hist.push([clock, theta]);
    while (hist.length > 2 && hist[1][0] < clock - WINDOW - 0.1) hist.shift();
    cv.setAttribute("aria-valuenow", String(count()));
    return held || omega !== 0 || clock - quiet < WINDOW + 0.05;
  };

  const angleAt = (e: PointerEvent) => {
    const p = local(cv, e);
    const { cx, cy } = geo();
    return Math.atan2(p.x - cx, -(p.y - cy));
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
      const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
      if (e.key === " ") {
        e.preventDefault();
        omega = 0;
        s.wake();
        return;
      }
      if (!d) return;
      e.preventDefault();
      omega = 0;
      theta = (Math.floor(theta / QUAD + 1e-6) + d * (e.shiftKey ? 10 : 1)) * QUAD + QUAD / 2;
      s.wake();
    },
    s.on,
  );

  return { step, draw };
}

export default function FlywheelEncoder() {
  const cv = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);
  useStage(cv, out, setup);
  return (
    <Frame
      n={2}
      name="Flywheel encoder"
      hint="spin and let go · grab to brake"
      formula="ω̇ = −0.35·ω − 0.6·sgn ω   A = [sin 24θ > 0]  B = [cos 24θ > 0]"
      readout={<span ref={out}>count +0000 · rpm    0.0 · —  </span>}
    >
      <canvas ref={cv} tabIndex={0} role="slider" aria-label="Flywheel encoder, 96 counts per turn" aria-valuenow={0} />
    </Frame>
  );
}
