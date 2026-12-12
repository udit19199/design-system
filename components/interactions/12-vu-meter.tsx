"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useRef } from "react";
import Frame from "./Frame";
import { font, local, resting, signed, spring, tick, useScene, type Scene } from "./b-kit";

const name = "VU meter";
const hint = "move fast to drive it";
const formula = "VU = 20·log₁₀(|v| / v₀)   v₀ = 900 px/s   τ = 300 ms";

const V0 = 900;
const MARKS = [-20, -10, -7, -5, -3, -2, -1, 0, 1, 2, 3];
const defl = (db: number) => Math.pow(10, db / 20) / Math.pow(10, 3 / 20);

export default function VuMeter() {
  const st = useRef({
    needle: { x: 0, v: 0 },
    dist: 0,
    sig: 0,
    peak: -20,
    hold: 0,
    lamp: 0,
    last: null as { x: number; y: number } | null,
    trail: [] as { x: number; y: number; t: number }[],
    clock: 0,
  });

  const step = (s: Scene, dt: number) => {
    const p = st.current;
    const { ctx, w, h, c } = s;
    p.clock += dt;
    const inst = p.dist / Math.max(dt, 1e-3);
    p.dist = 0;
    p.sig += (inst - p.sig) * (1 - Math.exp(-dt / 0.06));
    if (p.sig < 1) p.sig = 0;
    const amp = p.sig / V0;
    const db = amp > 0 ? Math.max(-20, 20 * Math.log10(amp)) : -20;
    const target = Math.min(1.08, amp / Math.pow(10, 3 / 20));
    if (s.reduced) {
      p.needle.x = target;
      p.needle.v = 0;
    } else {
      spring(p.needle, target, 0.32, 0.8, dt);
      if (p.needle.x > 1.08) {
        p.needle.x = 1.08;
        p.needle.v *= -0.3;
      }
      if (p.needle.x < 0) {
        p.needle.x = 0;
        p.needle.v *= -0.3;
      }
    }
    if (db >= p.peak) {
      p.peak = db;
      p.hold = 1.5;
    } else if (p.hold > 0) p.hold -= dt;
    else p.peak = Math.max(-20, p.peak - 10 * dt);
    if (db > 0) p.lamp = 0.3;
    else p.lamp = Math.max(0, p.lamp - dt);
    p.trail = p.trail.filter((q) => p.clock - q.t < 0.6);

    const cx = w / 2;
    const cy = h * 1.28;
    const R = h * 1.14;
    const span = 1.0;
    const ang = (d: number) => -Math.PI / 2 - span / 2 + d * span;

    ctx.lineCap = "round";
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.82, ang(0), ang(defl(0)));
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = p.needle.x >= defl(0) ? c.accent : c.ink2;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.82 + 2, ang(defl(0)), ang(1));
    ctx.stroke();

    ctx.lineWidth = 1;
    ctx.strokeStyle = c.ink;
    ctx.beginPath();
    for (const m of MARKS) tick(ctx, cx, cy, ang(defl(m)), R * 0.82, R * (m === 0 ? 0.9 : 0.87));
    for (let pc = 0; pc <= 100; pc += 10) tick(ctx, cx, cy, ang((pc / 100) * defl(0)), R * 0.82, R * 0.79);
    ctx.stroke();

    ctx.font = font(c, 10);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const m of MARKS) {
      if (m === -1 || m === 1) continue;
      const a = ang(defl(m));
      ctx.fillStyle = m > 0 ? c.ink : c.ink3;
      ctx.fillText(m > 0 ? `+${m}` : String(Math.abs(m)), cx + Math.cos(a) * R * 0.94, cy + Math.sin(a) * R * 0.94);
    }
    ctx.font = font(c, 8);
    ctx.fillStyle = c.ink3;
    for (let pc = 0; pc <= 100; pc += 50) {
      const a = ang((pc / 100) * defl(0));
      ctx.fillText(String(pc), cx + Math.cos(a) * R * 0.75, cy + Math.sin(a) * R * 0.75);
    }
    ctx.font = font(c, 11, 500);
    ctx.fillStyle = c.ink2;
    ctx.fillText("VU", cx, cy - R * 0.6);

    const pa = ang(Math.min(1, p.peak > -20 ? defl(p.peak) : 0));
    ctx.fillStyle = c.ink;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(pa) * R * 0.86, cy + Math.sin(pa) * R * 0.86, 2, 0, Math.PI * 2);
    ctx.fill();

    const maskY = cy - R * 0.42;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, maskY);
    ctx.clip();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    tick(ctx, cx, cy, ang(p.needle.x), R * 0.3, R * 0.98);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = c.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, maskY);
    ctx.lineTo(w, maskY);
    ctx.stroke();

    const lx = w - 22;
    const ly = 20;
    ctx.beginPath();
    ctx.arc(lx, ly, 4, 0, Math.PI * 2);
    if (p.lamp > 0) {
      ctx.fillStyle = c.accent;
      ctx.fill();
    } else {
      ctx.strokeStyle = c.ink3;
      ctx.stroke();
    }
    ctx.font = font(c, 8);
    ctx.fillStyle = c.ink3;
    ctx.textAlign = "right";
    ctx.fillText("PEAK", lx - 10, ly);

    ctx.fillStyle = c.ink3;
    for (const q of p.trail) {
      ctx.globalAlpha = 1 - (p.clock - q.t) / 0.6;
      ctx.fillRect(q.x - 1, q.y - 1, 2, 2);
    }
    ctx.globalAlpha = 1;

    const vu = 20 * Math.log10(Math.max(1e-3, p.needle.x * Math.pow(10, 3 / 20)));
    s.say(`${signed(Math.max(-20, vu)).padStart(6)} VU  peak ${signed(p.peak).padStart(6)}  ${Math.round(p.sig).toString().padStart(5)} px/s`);
    return p.sig > 0 || !resting(p.needle, target, 0.002) || p.peak > -20 || p.trail.length > 0 || p.lamp > 0;
  };

  const { canvas, readout, wake } = useScene(step);

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    const q = local(e);
    if (p.last) p.dist += Math.hypot(q.x - p.last.x, q.y - p.last.y);
    p.last = q;
    p.trail.push({ ...q, t: p.clock });
    if (p.trail.length > 40) p.trail.shift();
    wake();
  };
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    st.current.last = local(e);
  };
  const leave = () => {
    st.current.last = null;
  };
  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    st.current.dist += 30;
    wake();
  };

  return (
    <Frame n={12} name={name} hint={hint} formula={formula} readout={<span ref={readout}>{" −20.0 VU  peak  −20.0      0 px/s"}</span>}>
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="VU meter driven by pointer speed. Hold Space to drive it from the keyboard."
        style={{ cursor: "crosshair" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerLeave={leave}
        onPointerUp={leave}
        onKeyDown={key}
      />
    </Frame>
  );
}
