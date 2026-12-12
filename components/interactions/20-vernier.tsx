"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useRef } from "react";
import Frame from "./Frame";
import { band, font, grab, letGo, local, sans, signed, spring, useScene, Velocity, type Scene } from "./b-kit";

const name = "Vernier";
const hint = "slide the jaw · find the line";
const formula = "L = M + n·(1 − 9/10) mm   v(t) = v₀·e^(−t/0.18)";

const MAX = 20;
const SPAN = 30;

export default function Vernier() {
  const st = useRef({
    L: { x: 12.37, v: 0 },
    drag: false,
    x0: 0,
    l0: 0,
    vel: new Velocity(),
    reduced: false,
    left: 0,
    ppm: 1,
  });

  const step = (s: Scene, dt: number) => {
    const p = st.current;
    const { ctx, w, h, c } = s;
    p.reduced = s.reduced;
    let moving = p.drag;
    if (!p.drag) {
      const out = p.L.x < 0 ? 0 : p.L.x > MAX ? MAX : null;
      if (out !== null) {
        if (s.reduced) p.L = { x: out, v: 0 };
        else spring(p.L, out, 0.3, 1, dt);
        moving = Math.abs(p.L.x - out) > 1e-4;
      } else if (Math.abs(p.L.v) > 0.01) {
        p.L.x += p.L.v * dt;
        p.L.v *= Math.exp(-dt / 0.18);
        moving = true;
      } else p.L.v = 0;
    }
    const L = p.L.x;

    const left = 24;
    const ppm = (w - 48) / SPAN;
    Object.assign(p, { left, ppm });
    const base = h * 0.4;
    const X = (mm: number) => left + mm * ppm;

    ctx.strokeStyle = c.line;
    ctx.lineWidth = 1;
    ctx.strokeRect(left - 10, base - 46, w - 28, 46);

    const best = Math.round((L - Math.floor(L)) * 10);
    const hitMain = Math.floor(L) + best;

    ctx.lineCap = "butt";
    for (let mm = 0; mm <= SPAN; mm++) {
      const len = mm % 10 === 0 ? 22 : mm % 5 === 0 ? 15 : 9;
      ctx.strokeStyle = mm === hitMain ? c.accent : c.ink;
      ctx.lineWidth = mm === hitMain ? 1.5 : 1;
      ctx.globalAlpha = mm === hitMain ? 1 : 0.7;
      ctx.beginPath();
      ctx.moveTo(X(mm), base);
      ctx.lineTo(X(mm), base - len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = c.ink2;
    ctx.font = font(c, 10);
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    for (let cm = 0; cm <= SPAN / 10; cm++) ctx.fillText(String(cm), X(cm * 10), base - 28);

    const vx = X(L);
    const plateW = 9 * ppm + 20;
    ctx.strokeStyle = c.ink2;
    ctx.lineWidth = 1;
    ctx.strokeRect(vx - 10, base + 1, plateW, 40);
    for (let i = 0; i <= 10; i++) {
      const x = X(L + i * 0.9);
      const hit = i === best;
      ctx.strokeStyle = hit ? c.accent : c.ink;
      ctx.lineWidth = hit ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(x, base + 1);
      ctx.lineTo(x, base + 1 + (i % 5 === 0 ? 16 : 10));
      ctx.stroke();
    }
    ctx.fillStyle = c.ink3;
    ctx.font = font(c, 8);
    for (const i of [0, 5, 10]) ctx.fillText(String(i), X(L + i * 0.9), base + 30);

    const jy = h * 0.66;
    const jb = h * 0.86;
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(X(0), base);
    ctx.lineTo(X(0), jb);
    ctx.moveTo(vx, base + 41);
    ctx.lineTo(vx, jb);
    ctx.stroke();
    ctx.strokeStyle = c.ink3;
    ctx.beginPath();
    ctx.moveTo(X(0), jy);
    ctx.lineTo(vx, jy);
    for (const [x, d] of [[X(0), 1], [vx, -1]] as const) {
      ctx.moveTo(x + d * 5, jy - 3);
      ctx.lineTo(x, jy);
      ctx.lineTo(x + d * 5, jy + 3);
    }
    ctx.stroke();
    ctx.fillStyle = c.ink;
    ctx.font = sans(c, 15);
    ctx.textAlign = "left";
    const label = `${L.toFixed(2)} mm`;
    const lw = ctx.measureText(label).width;
    ctx.fillText(label, Math.min(w - 14 - lw, Math.max(X(0) + 6, (X(0) + vx) / 2 - lw / 2)), jy - 10);

    const reads = Math.floor(L) + best / 10;
    ctx.fillStyle = c.ink3;
    ctx.font = font(c, 9);
    ctx.fillText(`READS ${reads.toFixed(1)}`, X(0) + 6, jb);

    s.say(`true ${L.toFixed(2).padStart(5)}  reads ${reads.toFixed(1).padStart(4)} mm  line ${best}  v ${signed(p.L.v, 1)} mm/s`);
    return moving;
  };

  const { canvas, readout, wake } = useScene(step);

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    grab(e);
    p.drag = true;
    p.x0 = local(e).x;
    p.l0 = p.L.x;
    p.L.v = 0;
    p.vel.reset(p.L.x);
    wake();
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    if (!p.drag) return;
    p.L.x = band(p.l0 + (local(e).x - p.x0) / p.ppm, 0, MAX, 3);
    p.vel.push(p.L.x);
    wake();
  };
  const up = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    if (!p.drag) return;
    letGo(e, "ew-resize");
    p.drag = false;
    p.L.v = p.vel.get();
    if (p.reduced) {
      p.L = { x: Math.min(MAX, Math.max(0, p.L.x + p.L.v * 0.18)), v: 0 };
    }
    wake();
  };
  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const size = e.shiftKey ? 1 : e.altKey ? 0.01 : 0.1;
    const p = st.current;
    p.L = { x: Math.min(MAX, Math.max(0, Math.round((p.L.x + d * size) * 100) / 100)), v: 0 };
    wake();
  };

  return (
    <Frame n={20} name={name} hint={hint} formula={formula} readout={<span ref={readout}>{"true 12.37  reads 12.4 mm  line 4  v +0.0 mm/s"}</span>}>
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="Vernier caliper, 0 to 20 millimetres. Arrow keys move 0.1, Shift 1, Alt 0.01."
        style={{ cursor: "ew-resize" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      />
    </Frame>
  );
}
