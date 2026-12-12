"use client";

import { useRef } from "react";
import Frame from "./Frame";
import { TAU, Velocity, focusRing, local, pad, spring, useStage, wrap, type Stage } from "./batch-a-stage";

const COMBO = [12, 40, 7];
const LASH = 96;
const GATES = [COMBO[2], COMBO[1] + LASH, COMBO[0] - 2 * LASH].map((g) => ((g % 100) + 100) % 100);
const DRAG = 2.5;
const COULOMB = 3;
const { k: K, c: C } = spring(0.28, 1);
const NUM = TAU / 100;

const near = (p: number, g: number) => {
  const d = (((p - g) % 100) + 150) % 100 - 50;
  return Math.abs(d) < 0.75;
};

function setup(s: Stage) {
  const { cv, ctx, tok } = s;
  let d = 0;
  let omega = 0;
  const p = [0, -LASH, -2 * LASH];
  let pid = -1;
  let prevA = 0;
  let open = 0;
  let openV = 0;
  const vel = new Velocity();

  const geo = () => {
    const R = Math.min(s.W * 0.2, s.H * 0.33);
    return { cx: s.W * 0.28, cy: s.H * 0.52, R };
  };
  const at = (cx: number, cy: number, r: number, a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)] as const;

  const drive = () => {
    p[0] = d;
    for (let k = 1; k < 3; k++) {
      if (p[k] < p[k - 1] - LASH) p[k] = p[k - 1] - LASH;
      if (p[k] > p[k - 1] + LASH) p[k] = p[k - 1] + LASH;
    }
  };
  const aligned = () => p.map((pk, k) => near(pk, GATES[k]));
  const reading = () => ((Math.round(d) % 100) + 100) % 100;

  const draw = () => {
    const { cx, cy, R } = geo();
    ctx.clearRect(0, 0, s.W, s.H);
    ctx.lineCap = "round";
    const th = d * NUM;

    ctx.fillStyle = tok.accent;
    ctx.beginPath();
    ctx.moveTo(cx, cy - R * 1.08);
    ctx.lineTo(cx - 5, cy - R * 1.08 - 8);
    ctx.lineTo(cx + 5, cy - R * 1.08 - 8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = tok.paper;
    ctx.strokeStyle = tok.soft;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = tok.ink3;
    for (let k = 0; k < 90; k++) {
      const a = th + (k * TAU) / 90;
      ctx.globalAlpha = 0.15 + 0.5 * Math.max(0, Math.cos(a + Math.PI / 4));
      ctx.beginPath();
      ctx.moveTo(...at(cx, cy, R * 0.93, a));
      ctx.lineTo(...at(cx, cy, R, a));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    ctx.font = `${Math.max(9, Math.round(R * 0.11))}px ${tok.mono}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const cur = reading();
    for (let n = 0; n < 100; n++) {
      const a = th - n * NUM;
      const major = n % 10 === 0;
      const mid = n % 5 === 0;
      ctx.strokeStyle = n === cur ? tok.accent : major ? tok.ink : tok.ink3;
      ctx.lineWidth = major ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(...at(cx, cy, R * (major ? 0.74 : mid ? 0.79 : 0.83), a));
      ctx.lineTo(...at(cx, cy, R * 0.9, a));
      ctx.stroke();
      if (major) {
        ctx.fillStyle = tok.ink2;
        ctx.fillText(String(n), ...at(cx, cy, R * 0.62, a));
      }
    }
    ctx.strokeStyle = tok.line;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.42, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = pid !== -1 ? tok.accent : tok.ink3;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(...at(cx, cy, R * 0.08, th));
    ctx.lineTo(...at(cx, cy, R * 0.36, th));
    ctx.stroke();

    const ok = aligned();
    const wr = Math.min((s.W * 0.4 - 18) / 7.2, s.H * 0.11);
    const wy = s.H * 0.5;
    const x0 = s.W * 0.58 + wr;
    const gap = wr * 2.5;
    const fenceY = wy - wr - 6 + open * 8;
    for (let k = 0; k < 3; k++) {
      const wx = x0 + k * gap;
      const ga = (p[k] - GATES[k]) * NUM;
      ctx.strokeStyle = tok.ink2;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(wx, wy, wr, ga - Math.PI / 2 + 0.22, ga - Math.PI / 2 - 0.22 + TAU);
      ctx.stroke();
      ctx.strokeStyle = ok[k] ? tok.accent : tok.ink3;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const [gx0, gy0] = at(wx, wy, wr, ga - 0.22);
      const [gx1, gy1] = at(wx, wy, wr, ga + 0.22);
      const [gx2, gy2] = at(wx, wy, wr * 0.8, ga);
      ctx.moveTo(gx0, gy0);
      ctx.lineTo(gx2, gy2);
      ctx.lineTo(gx1, gy1);
      ctx.stroke();
      const pin = (p[k] * NUM) % TAU;
      ctx.fillStyle = tok.ink3;
      ctx.beginPath();
      ctx.arc(...at(wx, wy, wr * 0.55, pin + Math.PI), 2, 0, TAU);
      ctx.fill();
      ctx.fillStyle = tok.line;
      ctx.beginPath();
      ctx.arc(wx, wy, 2.5, 0, TAU);
      ctx.fill();
      ctx.font = `10px ${tok.mono}`;
      ctx.fillStyle = ok[k] ? tok.accent : tok.ink3;
      ctx.fillText(`W${k + 1}`, wx, wy + wr + 16);
    }
    ctx.strokeStyle = open > 0.5 ? tok.accent : tok.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0 - wr * 1.2, fenceY);
    ctx.lineTo(x0 + 2 * gap + wr * 1.2, fenceY);
    ctx.stroke();

    const by = wy + wr + 38;
    const bx = x0 - wr * 1.2 + open * wr * 1.4;
    const bw = 2 * gap + wr * 2.4 - wr * 1.4;
    ctx.fillStyle = tok.line;
    ctx.fillRect(bx, by + 2, bw, 12);
    ctx.fillStyle = tok.paper;
    ctx.fillRect(bx, by, bw, 12);
    ctx.strokeStyle = tok.soft;
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, 11);
    ctx.fillStyle = open > 0.5 ? tok.accent : tok.ink3;
    ctx.textAlign = "left";
    ctx.fillText(open > 0.5 ? "OPEN" : "LOCKED", x0 - wr * 1.2, by + 30);
    focusRing(s);

    s.say(`dial ${pad(cur)} · wheels ${p.map((pk) => pad(((Math.round(pk) % 100) + 100) % 100)).join(" ")} · gates ${ok.filter(Boolean).length}/3`);
    cv.setAttribute("aria-valuenow", String(cur));
  };

  const step = (dt: number) => {
    const held = pid !== -1;
    if (!held && omega !== 0) {
      const sg = Math.sign(omega);
      omega -= (DRAG * omega + COULOMB * sg) * dt;
      if (Math.sign(omega) !== sg || Math.abs(omega) < 0.05) omega = 0;
      d += (omega * dt) / NUM;
      drive();
    }
    const goal = aligned().every(Boolean) ? 1 : 0;
    if (s.reduce) {
      open = goal;
      openV = 0;
    } else {
      openV += (-K * (open - goal) - C * openV) * dt;
      open += openV * dt;
      if (Math.abs(open - goal) < 1e-3 && Math.abs(openV) < 1e-2) {
        open = goal;
        openV = 0;
      }
    }
    return held || omega !== 0 || open !== goal;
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
      vel.reset(e.timeStamp, d * NUM);
      s.wake();
    },
    s.on,
  );
  cv.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerId !== pid) return;
      const a = angleAt(e);
      d += wrap(a - prevA) / NUM;
      prevA = a;
      drive();
      vel.push(e.timeStamp, d * NUM);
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
      d = Math.round(d) + dir * (e.shiftKey ? 10 : 1);
      drive();
      s.wake();
    },
    s.on,
  );

  return { step, draw };
}

export default function CombinationDial() {
  const cv = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);
  useStage(cv, out, setup);
  return (
    <Frame
      n={6}
      name="Combination dial"
      hint="R to 12 ×3 · L to 40 ×3 · R to 07"
      formula="wₖ ∈ [wₖ₋₁ − 96, wₖ₋₁ + 96]   open ⇔ ∀k |wₖ − gₖ| < 0.75"
      readout={<span ref={out}>dial 00 · wheels 00 04 08 · gates 0/3</span>}
    >
      <canvas
        ref={cv}
        tabIndex={0}
        role="slider"
        aria-label="Combination dial, 0 to 99"
        aria-valuemin={0}
        aria-valuemax={99}
        aria-valuenow={0}
      />
    </Frame>
  );
}
