"use client";

import { useRef } from "react";
import Frame from "./Frame";
import { clamp, focusRing, local, pad, useStage, type Stage } from "./batch-a-stage";

const TRAVEL = 4;
const ACT = 2;
const RESET = 1.5;
const GAIN = 3000;
const PHRASE = "detent knob gauge ascii index module field iso stack ";

const curve: [number, number][] = [
  [0, 0.35],
  [1, 0.55],
  [1.8, 0.4],
  [3.4, 0.55],
  [4, 0.62],
];
const spring = (z: number) => {
  const c = clamp(z, 0, TRAVEL);
  for (let i = 1; i < curve.length; i++) {
    const [z0, f0] = curve[i - 1];
    const [z1, f1] = curve[i];
    if (c <= z1) {
      const t = (c - z0) / (z1 - z0);
      return f0 + (f1 - f0) * (t * t * (3 - 2 * t));
    }
  }
  return curve[curve.length - 1][1];
};

function setup(s: Stage) {
  const { cv, ctx, tok } = s;
  let z = 0;
  let v = 0;
  let F = 0;
  let base = 0;
  let pid = -1;
  let y0 = 0;
  let down = false;
  let count = 0;
  let typed = "";
  let flash = 0;

  const draw = () => {
    ctx.clearRect(0, 0, s.W, s.H);
    const cx = s.W * 0.27;
    const scale = Math.min(s.H * 0.03, 11);
    const kw = Math.min(s.W * 0.32, 150);
    const baseY = s.H * 0.62;

    ctx.font = `11px ${tok.mono}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillStyle = tok.ink2;
    const shown = typed.slice(-Math.floor((s.W - 32) / 7));
    ctx.fillText(shown, 16, s.H * 0.1);
    const tw = ctx.measureText(shown).width;
    ctx.fillStyle = flash > 0 ? tok.accent : tok.ink3;
    ctx.fillRect(16 + tw + 2, s.H * 0.1 - 6, 6, 12);

    ctx.strokeStyle = tok.line;
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - kw * 0.42 + 0.5, baseY + 0.5, kw * 0.84, scale * 3);
    ctx.beginPath();
    ctx.moveTo(cx - kw * 0.55, baseY + scale * 3 + 0.5);
    ctx.lineTo(cx + kw * 0.55, baseY + scale * 3 + 0.5);
    ctx.stroke();

    const top = baseY - scale * (TRAVEL + 1.2) + z * scale;
    ctx.strokeStyle = tok.ink3;
    ctx.beginPath();
    ctx.moveTo(cx - 6.5, top + scale * 2);
    ctx.lineTo(cx - 6.5, baseY);
    ctx.moveTo(cx + 6.5, top + scale * 2);
    ctx.lineTo(cx + 6.5, baseY);
    ctx.stroke();

    const skirt = scale * 2.2;
    const wall = 2 * (1 - clamp(z / TRAVEL, 0, 1));
    ctx.fillStyle = tok.line;
    ctx.beginPath();
    ctx.moveTo(cx - kw / 2, top + skirt);
    ctx.lineTo(cx + kw / 2, top + skirt);
    ctx.lineTo(cx + kw / 2, top + skirt + wall + 2);
    ctx.lineTo(cx - kw / 2, top + skirt + wall + 2);
    ctx.fill();
    ctx.fillStyle = tok.paper;
    ctx.strokeStyle = tok.soft;
    ctx.beginPath();
    ctx.moveTo(cx - kw / 2, top + skirt);
    ctx.lineTo(cx - kw * 0.4, top);
    ctx.quadraticCurveTo(cx, top + 5, cx + kw * 0.4, top);
    ctx.lineTo(cx + kw / 2, top + skirt);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = down ? tok.accent : tok.ink3;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 8, top + skirt * 0.55);
    ctx.lineTo(cx + 8, top + skirt * 0.55);
    ctx.stroke();

    const gx0 = s.W * 0.56;
    const gx1 = s.W - 22;
    const gy0 = s.H * 0.24;
    const gy1 = s.H * 0.8;
    const X = (mm: number) => gx0 + (mm / TRAVEL) * (gx1 - gx0);
    const Y = (n: number) => gy1 - (n / 1) * (gy1 - gy0);
    ctx.lineWidth = 1;
    ctx.strokeStyle = tok.soft;
    ctx.beginPath();
    ctx.moveTo(gx0, gy0);
    ctx.lineTo(gx0, gy1);
    ctx.lineTo(gx1, gy1);
    ctx.stroke();
    ctx.setLineDash([2, 3]);
    ctx.strokeStyle = tok.line;
    ctx.beginPath();
    ctx.moveTo(X(RESET) + 0.5, gy0);
    ctx.lineTo(X(RESET) + 0.5, gy1);
    ctx.stroke();
    ctx.strokeStyle = tok.accent;
    ctx.beginPath();
    ctx.moveTo(X(ACT) + 0.5, gy0);
    ctx.lineTo(X(ACT) + 0.5, gy1);
    ctx.stroke();
    if (F > 0) {
      ctx.strokeStyle = tok.ink2;
      ctx.beginPath();
      ctx.moveTo(gx0, Y(F) + 0.5);
      ctx.lineTo(gx1, Y(F) + 0.5);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.strokeStyle = tok.ink3;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const mm = (i / 80) * TRAVEL;
      if (i === 0) ctx.moveTo(X(mm), Y(spring(mm)));
      else ctx.lineTo(X(mm), Y(spring(mm)));
    }
    ctx.stroke();
    ctx.fillStyle = tok.accent;
    ctx.beginPath();
    ctx.arc(X(clamp(z, 0, TRAVEL)), Y(spring(z)), 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = `10px ${tok.mono}`;
    ctx.fillStyle = tok.ink3;
    ctx.textAlign = "center";
    ctx.fillText("0", gx0, gy1 + 12);
    ctx.fillText(`${TRAVEL} mm`, gx1, gy1 + 12);
    ctx.fillStyle = tok.accent;
    ctx.fillText("act", X(ACT), gy0 - 10);
    ctx.fillStyle = tok.ink3;
    ctx.fillText("rst", X(RESET), gy0 - 10);
    ctx.textAlign = "right";
    ctx.fillText("1 N", gx0 - 6, gy0);
    focusRing(s);

    s.say(`travel ${clamp(z, 0, TRAVEL).toFixed(2)} mm · F ${F.toFixed(2)} N · keys ${pad(count, 3)}`);
  };

  const step = (dt: number) => {
    flash = Math.max(0, flash - dt);
    const goal = base;
    F += (goal - F) * Math.min(1, dt * 40);
    if (Math.abs(F - goal) < 0.002) F = goal;
    if (s.reduce) {
      z = F > spring(1) ? TRAVEL : F > 0 ? 0.5 : 0;
      v = 0;
    } else {
      const n = Math.ceil(dt * 2000);
      const h = dt / n;
      for (let i = 0; i < n; i++) {
        let a = (F - spring(z)) * GAIN - 20 * v;
        if (z > TRAVEL) a += -(z - TRAVEL) * 4e5 - 600 * v;
        if (z < 0) a += -z * 4e5 - 600 * v;
        v += a * h;
        z += v * h;
      }
    }
    if (!down && z >= ACT) {
      down = true;
      count++;
      typed += PHRASE[(count - 1) % PHRASE.length];
      flash = 0.12;
      cv.setAttribute("aria-pressed", "true");
    } else if (down && z < RESET) {
      down = false;
      cv.setAttribute("aria-pressed", "false");
    }
    const rest = F === goal && Math.abs(v) < 0.05 && (F === 0 ? Math.abs(z) < 0.01 : true);
    if (rest && F === 0) {
      z = 0;
      v = 0;
    }
    return !rest || flash > 0 || pid !== -1;
  };

  const press = (force: number) => {
    base = force;
    s.wake();
  };
  cv.addEventListener(
    "pointerdown",
    (e) => {
      if (pid !== -1 || e.button !== 0) return;
      pid = e.pointerId;
      cv.setPointerCapture(pid);
      y0 = local(cv, e).y;
      press(0.75);
    },
    s.on,
  );
  cv.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerId !== pid) return;
      press(clamp(0.75 + (local(cv, e).y - y0) * 0.006, 0.3, 1));
    },
    s.on,
  );
  const end = (e: PointerEvent) => {
    if (e.pointerId !== pid) return;
    pid = -1;
    press(0);
  };
  cv.addEventListener("pointerup", end, s.on);
  cv.addEventListener("pointercancel", end, s.on);
  cv.addEventListener(
    "keydown",
    (e) => {
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      if (!e.repeat) press(0.75);
    },
    s.on,
  );
  cv.addEventListener(
    "keyup",
    (e) => {
      if (e.key !== " " && e.key !== "Enter") return;
      press(0);
    },
    s.on,
  );

  return { step, draw };
}

export default function TactileKeycap() {
  const cv = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);
  useStage(cv, out, setup);
  return (
    <Frame
      n={4}
      name="Tactile keycap"
      hint="press · drag up to feather the bump · space"
      formula="m·z̈ = F − f(z) − c·ż   actuate 2.0 mm · reset 1.5 mm"
      readout={<span ref={out}>travel 0.00 mm · F 0.00 N · keys 000</span>}
    >
      <canvas ref={cv} tabIndex={0} role="button" aria-label="Tactile keycap" aria-pressed={false} />
    </Frame>
  );
}
