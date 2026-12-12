"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useRef } from "react";
import Frame from "./Frame";
import { band, clamp, font, grab, letGo, local, project, resting, sans, signed, spring, tick, useScene, Velocity, type Scene } from "./b-kit";

const name = "Flick needle";
const hint = "grab the needle · flick it";
const formula = "θ″ = −k(θ − θ*) − cθ′   θ* = snap₅(θ + 0.5·θ′)";

export default function FlickNeedle() {
  const st = useRef({
    n: { x: 68, v: 0 },
    target: 68,
    drag: false,
    offset: 0,
    peak: 0,
    vel: new Velocity(),
    cx: 0,
    cy: 0,
    R: 1,
  });

  const valueAt = (x: number, y: number) => {
    const p = st.current;
    let a = Math.atan2(y - p.cy, x - p.cx);
    if (a < 0) a += Math.PI * 2;
    else if (a < Math.PI / 2) a += Math.PI * 2;
    return ((a - Math.PI) / Math.PI) * 100;
  };

  const step = (s: Scene, dt: number) => {
    const p = st.current;
    const { ctx, w, h, c } = s;
    if (!p.drag) {
      if (s.reduced) {
        p.n.x = p.target;
        p.n.v = 0;
      } else {
        spring(p.n, p.target, 0.5, 0.38, dt);
        if (p.n.x < 0 || p.n.x > 100) {
          p.n.x = clamp(p.n.x, 0, 100);
          p.n.v *= -0.35;
        }
        p.peak = Math.max(p.peak, Math.abs(p.n.x - p.target));
      }
    }

    const R = Math.min(w * 0.4, h * 0.6);
    const cx = w / 2;
    const cy = h * 0.7;
    Object.assign(p, { cx, cy, R });
    const ang = (v: number) => Math.PI + (v / 100) * Math.PI;

    ctx.lineCap = "round";
    ctx.strokeStyle = c.ink;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= 100; i += 2.5) tick(ctx, cx, cy, ang(i), R * (i % 25 === 0 ? 0.86 : i % 5 === 0 ? 0.9 : 0.94), R);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = c.line;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.78, Math.PI, Math.PI * 2);
    ctx.stroke();
    const shown = clamp(p.n.x, 0, 100);
    ctx.strokeStyle = c.accent;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.78, Math.PI, ang(shown));
    ctx.stroke();

    const projected = p.drag ? clamp(Math.round((p.n.x + project(p.vel.get())) / 5) * 5, 0, 100) : p.target;
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    tick(ctx, cx, cy, ang(projected), R * 1.04, R * 1.12);
    ctx.stroke();

    ctx.fillStyle = c.ink3;
    ctx.font = font(c, 10);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i <= 100; i += 25) {
      const a = ang(i);
      ctx.fillText(String(i), cx + Math.cos(a) * R * 0.66, cy + Math.sin(a) * R * 0.66);
    }

    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    tick(ctx, cx, cy, ang(p.n.x), -R * 0.08, R * 0.95);
    ctx.stroke();
    ctx.fillStyle = c.ink;
    ctx.strokeStyle = c.paper;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = c.ink;
    ctx.font = sans(c, Math.round(R * 0.2));
    ctx.textBaseline = "alphabetic";
    ctx.fillText(shown.toFixed(1), cx, cy + R * 0.32);
    ctx.fillStyle = c.ink3;
    ctx.font = font(c, 9);
    ctx.fillText("OUTPUT / %", cx, cy + R * 0.45);

    s.say(`val ${shown.toFixed(1).padStart(5)}  ω ${signed(p.n.v, 0).padStart(5)}/s  →${String(projected).padStart(4)}  over ${p.peak.toFixed(1)}`);
    return p.drag || !resting(p.n, p.target, 0.02);
  };

  const { canvas, readout, wake } = useScene(step);

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    const { x, y } = local(e);
    grab(e);
    p.drag = true;
    p.offset = p.n.x - valueAt(x, y);
    p.vel.reset(p.n.x);
    wake();
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    if (!p.drag) return;
    const { x, y } = local(e);
    p.n.x = band(valueAt(x, y) + p.offset, 0, 100, 30);
    p.vel.push(p.n.x);
    wake();
  };
  const up = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    if (!p.drag) return;
    letGo(e);
    p.drag = false;
    p.n.v = p.vel.get();
    p.target = clamp(Math.round((p.n.x + project(p.n.v)) / 5) * 5, 0, 100);
    p.peak = 0;
    wake();
  };
  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const p = st.current;
    const d = e.shiftKey ? 10 : 1;
    const next =
      e.key === "ArrowRight" || e.key === "ArrowUp" ? p.target + d
      : e.key === "ArrowLeft" || e.key === "ArrowDown" ? p.target - d
      : e.key === "Home" ? 0
      : e.key === "End" ? 100
      : null;
    if (next === null) return;
    e.preventDefault();
    p.target = clamp(next, 0, 100);
    p.n.x = p.target;
    p.n.v = 0;
    p.peak = 0;
    wake();
  };

  return (
    <Frame n={11} name={name} hint={hint} formula={formula} readout={<span ref={readout}>val  68.0  ω    +0/s  →  68  over 0.0</span>}>
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="Gauge needle, 0 to 100. Arrow keys move it, Shift for steps of 10."
        style={{ cursor: "grab" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      />
    </Frame>
  );
}
