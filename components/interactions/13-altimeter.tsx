"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useRef } from "react";
import Frame from "./Frame";
import { band, font, grab, letGo, local, sans, signed, spring, tick, useScene, Velocity, type Scene } from "./b-kit";

const name = "Altimeter";
const hint = "drag up to climb · fling";
const formula = "h(t) = h₀ + v₀τ(1 − e^(−t/τ))   τ = 0.5 s";

const FT_PER_PX = 8;
const MAX = 30000;
const TAU_S = 0.5;

const fmt = (h: number) => Math.round(h).toLocaleString("en-US");

export default function Altimeter() {
  const st = useRef({
    h: { x: 12480, v: 0 },
    drag: false,
    y0: 0,
    h0: 0,
    vel: new Velocity(),
    reduced: false,
  });

  const step = (s: Scene, dt: number) => {
    const p = st.current;
    const { ctx, w, h, c } = s;
    p.reduced = s.reduced;
    let moving = p.drag;
    if (!p.drag) {
      const lo = p.h.x < 0;
      const hi = p.h.x > MAX;
      if (lo || hi) {
        spring(p.h, lo ? 0 : MAX, 0.35, 1, dt);
        if (s.reduced) p.h = { x: lo ? 0 : MAX, v: 0 };
        moving = Math.abs(p.h.x - (lo ? 0 : MAX)) > 0.5;
      } else if (Math.abs(p.h.v) > 1) {
        p.h.x += p.h.v * dt;
        p.h.v *= Math.exp(-dt / TAU_S);
        moving = true;
      } else p.h.v = 0;
    }
    const alt = p.h.x;

    const R = Math.min(w * 0.27, h * 0.4);
    const cx = w * 0.33;
    const cy = h * 0.5;
    ctx.lineCap = "round";
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    for (let i = 0; i < 50; i++) tick(ctx, cx, cy, (i / 50) * Math.PI * 2 - Math.PI / 2, R * (i % 5 === 0 ? 0.84 : 0.9), R * 0.96);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = c.ink2;
    ctx.font = font(c, 10);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(String(i), cx + Math.cos(a) * R * 0.72, cy + Math.sin(a) * R * 0.72);
    }
    ctx.fillStyle = c.ink3;
    ctx.font = font(c, 8);
    ctx.fillText("100 FT", cx, cy - R * 0.36);

    const a100 = ((alt % 1000) / 1000) * Math.PI * 2 - Math.PI / 2;
    const a1k = ((alt % 10000) / 10000) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    tick(ctx, cx, cy, a1k, 0, R * 0.45);
    ctx.stroke();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    tick(ctx, cx, cy, a100, -R * 0.12, R * 0.9);
    ctx.stroke();
    ctx.fillStyle = c.ink;
    ctx.strokeStyle = c.paper;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const digits = 5;
    const dw = Math.min(w * 0.055, 26);
    const lh = dw * 1.5;
    const x1 = w * 0.92;
    const x0 = x1 - digits * dw;
    const wy = cy;
    const winH = lh * 1.5;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, wy - winH / 2, digits * dw, winH);
    ctx.clip();
    ctx.font = sans(c, Math.round(dw * 0.95));
    const a = Math.max(0, alt);
    for (let i = 0; i < digits; i++) {
      const pow = Math.pow(10, i);
      const base = Math.floor(a / pow) % 10;
      const lower = a % pow;
      const pos = i === 0 ? a % 10 : base + Math.max(0, lower - (pow - 1));
      const x = x1 - (i + 0.5) * dw;
      for (let k = Math.floor(pos) - 1; k <= Math.floor(pos) + 2; k++) {
        const y = wy + (pos - k) * lh;
        const dist = Math.abs(y - wy) / lh;
        ctx.globalAlpha = Math.max(0, 1 - dist * 0.9);
        ctx.fillStyle = i < 2 ? c.ink3 : c.ink;
        ctx.fillText(String(((k % 10) + 10) % 10), x, y);
      }
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = c.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= digits; i++) {
      ctx.moveTo(x0 + i * dw, wy - winH / 2);
      ctx.lineTo(x0 + i * dw, wy + winH / 2);
    }
    ctx.rect(x0, wy - winH / 2, digits * dw, winH);
    ctx.stroke();
    ctx.strokeStyle = c.accent;
    ctx.beginPath();
    ctx.moveTo(x0 - 6, wy);
    ctx.lineTo(x0 - 2, wy);
    ctx.stroke();
    ctx.fillStyle = c.ink3;
    ctx.font = font(c, 9);
    ctx.textAlign = "right";
    ctx.fillText("ALT / FT", x1, wy + winH / 2 + 14);
    const vs = p.h.v * 60;
    ctx.fillText(`VS ${signed(vs, 0)}`, x1, wy - winH / 2 - 12);

    s.say(`${fmt(alt).padStart(7)} ft  vs ${signed(vs, 0).padStart(8)} ft/min`);
    return moving;
  };

  const { canvas, readout, wake } = useScene(step);

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    grab(e);
    p.drag = true;
    p.y0 = local(e).y;
    p.h0 = p.h.x;
    p.h.v = 0;
    p.vel.reset(p.h.x);
    wake();
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    if (!p.drag) return;
    p.h.x = band(p.h0 + (p.y0 - local(e).y) * FT_PER_PX, 0, MAX, 400);
    p.vel.push(p.h.x);
    wake();
  };
  const up = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    if (!p.drag) return;
    letGo(e, "ns-resize");
    p.drag = false;
    p.h.v = p.vel.get();
    if (p.reduced) {
      p.h.x = Math.min(MAX, Math.max(0, p.h.x + p.h.v * TAU_S));
      p.h.v = 0;
    }
    wake();
  };
  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const p = st.current;
    const d = e.key === "PageUp" ? 1000 : e.key === "PageDown" ? -1000 : e.key === "ArrowUp" ? 10 : e.key === "ArrowDown" ? -10 : 0;
    if (!d) return;
    e.preventDefault();
    p.h = { x: Math.min(MAX, Math.max(0, p.h.x + d * (e.shiftKey ? 10 : 1))), v: 0 };
    wake();
  };

  return (
    <Frame n={13} name={name} hint={hint} formula={formula} readout={<span ref={readout}>{" 12,480 ft  vs       +0 ft/min"}</span>}>
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="Altimeter. Arrow keys climb 10 feet, Page keys 1000."
        style={{ cursor: "ns-resize" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      />
    </Frame>
  );
}
