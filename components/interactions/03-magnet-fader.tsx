"use client";

import { useRef } from "react";
import Frame from "./Frame";
import { Velocity, clamp, focusRing, local, rubber, spring, useStage, type Stage } from "./batch-a-stage";

const SCALE: [number, number][] = [
  [0, -Infinity],
  [0.06, -60],
  [0.14, -40],
  [0.25, -30],
  [0.4, -20],
  [0.55, -10],
  [0.75, 0],
  [1, 10],
];
const MAGNETS = [
  { u: 0, name: "-∞" },
  { u: 0.4, name: "-20" },
  { u: 0.55, name: "-10" },
  { u: 0.75, name: "unity" },
];
const SIGMA = 10;
const { k: KF, c: CF } = spring(0.05, 0.9);
const G = 3.26 * KF;
const LOOSE = 18;

const dbOf = (u: number) => {
  for (let i = 1; i < SCALE.length; i++) {
    const [u0, d0] = SCALE[i - 1];
    const [u1, d1] = SCALE[i];
    if (u <= u1) return u <= 0.001 ? -Infinity : i === 1 ? d1 + (u - u1) * 400 : d0 + ((d1 - d0) * (u - u0)) / (u1 - u0);
  }
  return 10;
};

function setup(s: Stage) {
  const { cv, ctx, tok } = s;
  let x = 0.75;
  let v = 0;
  let finger = 0;
  let pid = -1;
  let grab = 0;
  let startX = x;
  let press = 0;
  const vel = new Velocity();

  const geo = () => {
    const y0 = s.H * 0.12;
    const y1 = s.H * 0.86;
    return { cx: s.W * 0.5, y0, y1, L: y1 - y0 };
  };

  const magnetForce = (px: number, L: number) => {
    let f = 0;
    for (const m of MAGNETS) {
      const d = m.u * L - px;
      f += G * d * Math.exp(-((d / SIGMA) ** 2));
    }
    return f;
  };
  const near = () => {
    const { L } = geo();
    return MAGNETS.find((m) => Math.abs(m.u - x) * L < 1.5) ?? null;
  };

  const draw = () => {
    const { cx, y0, y1, L } = geo();
    const yOf = (u: number) => y1 - u * L;
    ctx.clearRect(0, 0, s.W, s.H);

    ctx.font = `10px ${tok.mono}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "right";
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const major = i % 5 === 0;
      ctx.strokeStyle = u <= x ? tok.ink2 : tok.line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 46 - (major ? 8 : 4), yOf(u) + 0.5);
      ctx.lineTo(cx - 46, yOf(u) + 0.5);
      ctx.stroke();
    }
    ctx.fillStyle = tok.ink3;
    for (const [u, d] of SCALE) {
      if (u === 0.06 || u === 0.14) continue;
      ctx.fillText(d === -Infinity ? "-∞" : d > 0 ? `+${d}` : String(d), cx - 62, yOf(u));
    }

    const snap = near();
    const fieldX = cx + 52;
    for (let y = y0; y <= y1; y += 6) {
      const px = y1 - y;
      let p = 0;
      for (const m of MAGNETS) p = Math.max(p, Math.exp(-(((m.u * L - px) / (SIGMA * 1.4)) ** 2)));
      if (p < 0.04) continue;
      ctx.fillStyle = tok.ink2;
      ctx.globalAlpha = 0.25 + 0.75 * p;
      ctx.beginPath();
      ctx.arc(fieldX, y, 0.6 + p * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = "left";
    for (const m of MAGNETS) {
      const live = snap === m;
      ctx.strokeStyle = live ? tok.accent : tok.ink3;
      ctx.lineWidth = live ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(fieldX + 10, yOf(m.u) - 5);
      ctx.lineTo(fieldX + 14, yOf(m.u) - 5);
      ctx.lineTo(fieldX + 14, yOf(m.u) + 5);
      ctx.lineTo(fieldX + 10, yOf(m.u) + 5);
      ctx.stroke();
      ctx.fillStyle = live ? tok.accent : tok.ink3;
      ctx.fillText(m.name, fieldX + 20, yOf(m.u));
    }

    ctx.fillStyle = tok.dark;
    ctx.strokeStyle = tok.soft;
    ctx.lineWidth = 1;
    ctx.fillRect(cx - 3, y0 - 6, 6, L + 12);
    ctx.strokeRect(cx - 3.5, y0 - 6.5, 7, L + 13);
    ctx.strokeStyle = tok.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, y1);
    ctx.lineTo(cx, yOf(clamp(x, 0, 1)));
    ctx.stroke();

    const ty = yOf(x);
    const tw = 64;
    const th = 30;
    const sink = 2 * press;
    ctx.fillStyle = tok.line;
    ctx.fillRect(cx - tw / 2, ty - th / 2 + 2, tw, th);
    ctx.fillStyle = tok.paper;
    ctx.fillRect(cx - tw / 2, ty - th / 2 + sink, tw, th);
    ctx.strokeStyle = tok.soft;
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - tw / 2 + 0.5, ty - th / 2 + sink + 0.5, tw - 1, th - 1);
    ctx.strokeStyle = tok.line;
    for (let i = -3; i <= 3; i++) {
      if (i === 0) continue;
      ctx.beginPath();
      ctx.moveTo(cx - tw / 2 + 8, ty + sink + i * 3.5 + 0.5);
      ctx.lineTo(cx + tw / 2 - 8, ty + sink + i * 3.5 + 0.5);
      ctx.stroke();
    }
    ctx.strokeStyle = tok.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - tw / 2 + 4, ty + sink);
    ctx.lineTo(cx + tw / 2 - 4, ty + sink);
    ctx.stroke();
    focusRing(s);

    const raw = dbOf(clamp(x, 0, 1));
    const db = Math.abs(raw) < 0.05 ? 0 : raw;
    const dbs = db === -Infinity ? "   -∞" : (db > 0 ? "+" : "") + db.toFixed(1);
    s.say(`pos ${clamp(x, 0, 1).toFixed(3)} · gain ${dbs.padStart(5)} dB · snap ${snap ? snap.name.padEnd(5) : "—    "}`);
    cv.setAttribute("aria-valuenow", clamp(x, 0, 1).toFixed(2));
    cv.setAttribute("aria-valuetext", `${dbs.trim()} dB`);
  };

  const step = (dt: number) => {
    const { L } = geo();
    const held = pid !== -1;
    press += ((held ? 1 : 0) - press) * Math.min(1, dt * 30);
    const n = Math.ceil(dt * 1000);
    const h = dt / n;
    let px = x * L;
    let pv = v * L;
    const target = finger * L;
    for (let i = 0; i < n; i++) {
      let a = magnetForce(px, L);
      a += held ? KF * (target - px) - CF * pv : -LOOSE * pv;
      if (px < 0) a += -KF * px - CF * pv;
      if (px > L) a += KF * (L - px) - CF * pv;
      pv += a * h;
      px += pv * h;
    }
    x = px / L;
    v = pv / L;
    const still = Math.abs(pv) < 0.5 && Math.abs(magnetForce(px, L)) < 40 && px >= -0.5 && px <= L + 0.5;
    if (!held && still) v = 0;
    return held || !still || Math.abs(press - (held ? 1 : 0)) > 0.01;
  };

  const uAt = (e: PointerEvent) => {
    const { y1, L } = geo();
    return (y1 - local(cv, e).y) / L;
  };
  const shape = (u: number) => {
    const { L } = geo();
    if (u < 0) return rubber(u * L, L * 0.25) / L;
    if (u > 1) return 1 + rubber((u - 1) * L, L * 0.25) / L;
    return u;
  };

  cv.addEventListener(
    "pointerdown",
    (e) => {
      if (pid !== -1 || e.button !== 0) return;
      pid = e.pointerId;
      cv.setPointerCapture(pid);
      const { L } = geo();
      const u = uAt(e);
      grab = Math.abs(u - x) * L < 24 ? u - x : 0;
      startX = x;
      finger = shape(u - grab);
      vel.reset(e.timeStamp, u);
      s.wake();
    },
    s.on,
  );
  cv.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerId !== pid) return;
      const u = uAt(e);
      finger = shape(u - grab);
      vel.push(e.timeStamp, u);
      s.wake();
    },
    s.on,
  );
  const end = (e: PointerEvent, commit: boolean) => {
    if (e.pointerId !== pid) return;
    pid = -1;
    v = commit ? vel.get(e.timeStamp) : 0;
    if (s.reduce) {
      const { L } = geo();
      const m = MAGNETS.find((mm) => Math.abs(mm.u - x) * L < SIGMA * 1.5);
      x = clamp(m ? m.u : x, 0, 1);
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
        x = startX;
        v = 0;
        s.wake();
        return;
      }
      const d = e.key === "ArrowUp" || e.key === "ArrowRight" ? 1 : e.key === "ArrowDown" || e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      v = 0;
      if (e.shiftKey) {
        const list = d > 0 ? MAGNETS.filter((m) => m.u > x + 0.005) : MAGNETS.filter((m) => m.u < x - 0.005).reverse();
        x = list.length ? list[0].u : d > 0 ? 1 : 0;
      } else x = clamp(x + d * 0.01, 0, 1);
      s.wake();
    },
    s.on,
  );

  return { step, draw };
}

export default function MagnetFader() {
  const cv = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);
  useStage(cv, out, setup);
  return (
    <Frame
      n={3}
      name="Magnet fader"
      hint="drag the cap · it sticks at the marks · shift+arrows jump"
      formula="F = k(p − x) + Σ G·d·e^(−(d/σ)²)   σ = 10px"
      readout={<span ref={out}>pos 0.750 · gain   0.0 dB · snap unity</span>}
    >
      <canvas ref={cv} tabIndex={0} role="slider" aria-label="Magnet fader" aria-valuemin={0} aria-valuemax={1} aria-valuenow={0.75} />
    </Frame>
  );
}
