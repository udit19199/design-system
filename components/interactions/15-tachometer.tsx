"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useRef } from "react";
import Frame from "./Frame";
import { clamp, font, local, sans, spring, TAU, tick, useScene, type Scene } from "./b-kit";

const name = "Tachometer";
const hint = "hold to rev · higher is more throttle";
const formula = "ω′ = (ω*(thr) − ω) / τ   τ↑ 0.35 s  τ↓ 0.9 s   cut ≥ 7,200";

const IDLE = 850;
const TOP = 8400;
const CUT = 7200;
const RED = 7000;
const SHIFT = 6500;

export default function Tachometer() {
  const st = useRef({
    rpm: IDLE,
    needle: { x: IDLE, v: 0 },
    thr: 0,
    want: 0,
    held: false,
    cut: 0,
    cuts: 0,
  });

  const step = (s: Scene, dt: number) => {
    const p = st.current;
    const { ctx, w, h, c } = s;
    p.thr += (p.want - p.thr) * (1 - Math.exp(-dt / 0.06));
    const target = IDLE + p.thr * (TOP - IDLE);
    if (p.cut > 0) {
      p.cut -= dt;
      p.rpm -= 5200 * dt;
    } else if (s.reduced) p.rpm = Math.min(target, CUT);
    else {
      p.rpm += ((target - p.rpm) / (target > p.rpm ? 0.35 : 0.9)) * dt;
      if (p.rpm >= CUT) {
        p.cut = 0.07;
        p.cuts++;
      }
    }
    if (s.reduced) p.needle = { x: p.rpm, v: 0 };
    else spring(p.needle, p.rpm, 0.09, 0.7, dt);

    const R = Math.min(w * 0.36, h * 0.44);
    const cx = w * 0.46;
    const cy = h * 0.52;
    const a0 = Math.PI * 0.75;
    const sweep = Math.PI * 1.5;
    const ang = (r: number) => a0 + (r / 8000) * sweep;

    ctx.lineCap = "butt";
    ctx.strokeStyle = c.ink2;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let r = RED + 50; r < 8000; r += 70) {
      const a = ang(r);
      ctx.moveTo(cx + Math.cos(a) * R * 0.92, cy + Math.sin(a) * R * 0.92);
      const b = ang(r + 90);
      ctx.lineTo(cx + Math.cos(b) * R, cy + Math.sin(b) * R);
    }
    ctx.stroke();

    ctx.lineCap = "round";
    ctx.strokeStyle = c.ink;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    for (let r = 0; r <= 8000; r += 250) tick(ctx, cx, cy, ang(r), R * (r % 1000 === 0 ? 0.84 : r % 500 === 0 ? 0.88 : 0.92), R);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.font = font(c, 11);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let k = 0; k <= 8; k++) {
      const a = ang(k * 1000);
      ctx.fillStyle = k >= 7 ? c.ink : c.ink3;
      ctx.fillText(String(k), cx + Math.cos(a) * R * 0.72, cy + Math.sin(a) * R * 0.72);
    }

    ctx.strokeStyle = c.line;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.6, ang(0), ang(8000));
    ctx.stroke();
    ctx.strokeStyle = c.accent;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.6, ang(0), ang(clamp(p.needle.x, 0, 8000)));
    ctx.stroke();

    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    tick(ctx, cx, cy, ang(p.needle.x), -R * 0.14, R * 0.96);
    ctx.stroke();
    ctx.fillStyle = c.ink;
    ctx.strokeStyle = c.paper;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = c.ink;
    ctx.font = sans(c, Math.round(R * 0.2));
    ctx.textBaseline = "alphabetic";
    ctx.fillText(Math.round(p.rpm).toLocaleString("en-US"), cx, cy + R * 0.52);
    ctx.fillStyle = c.ink3;
    ctx.font = font(c, 9);
    ctx.fillText("RPM", cx, cy + R * 0.66);
    ctx.fillText("×1000", cx, cy - R * 0.3);

    ctx.beginPath();
    ctx.arc(cx, cy - R * 0.45, 4, 0, TAU);
    if (p.rpm >= SHIFT) {
      ctx.fillStyle = c.accent;
      ctx.fill();
    } else {
      ctx.strokeStyle = c.ink3;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    const bx = w - 26;
    const by0 = h * 0.15;
    const by1 = h * 0.85;
    ctx.strokeStyle = c.line;
    ctx.lineWidth = 1;
    ctx.strokeRect(bx - 4, by0, 8, by1 - by0);
    ctx.fillStyle = c.accent;
    const fh = (by1 - by0) * p.thr;
    ctx.fillRect(bx - 4, by1 - fh, 8, fh);
    ctx.fillStyle = c.ink3;
    ctx.font = font(c, 8);
    ctx.fillText("THR", bx, by1 + 14);

    s.say(`${Math.round(p.rpm).toLocaleString("en-US").padStart(5)} rpm  thr ${String(Math.round(p.thr * 100)).padStart(3)}%  cut ${p.cuts}`);
    return p.held || p.thr > 0.002 || Math.abs(p.rpm - IDLE) > 1 || Math.abs(p.needle.x - p.rpm) > 0.5 || Math.abs(p.needle.v) > 1;
  };

  const { canvas, readout, wake } = useScene(step);

  const throttle = (e: PointerEvent<HTMLCanvasElement>) => {
    const { y } = local(e);
    const r = e.currentTarget.getBoundingClientRect();
    st.current.want = clamp((r.height * 0.92 - y) / (r.height * 0.8), 0.15, 1);
  };
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    st.current.held = true;
    throttle(e);
    wake();
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!st.current.held) return;
    throttle(e);
    wake();
  };
  const up = () => {
    st.current.held = false;
    st.current.want = 0;
    wake();
  };
  const keyDown = (e: KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key !== " " && e.key !== "ArrowUp") return;
    e.preventDefault();
    if (e.repeat) return;
    st.current.held = true;
    st.current.want = e.shiftKey ? 0.5 : 1;
    wake();
  };
  const keyUp = (e: KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key !== " " && e.key !== "ArrowUp") return;
    up();
  };

  return (
    <Frame n={15} name={name} hint={hint} formula={formula} readout={<span ref={readout}>{"  850 rpm  thr   0%  cut 0"}</span>}>
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="Tachometer. Hold Space or Up arrow to rev, Shift for half throttle."
        style={{ cursor: "ns-resize" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onBlur={up}
        onKeyDown={keyDown}
        onKeyUp={keyUp}
      />
    </Frame>
  );
}
