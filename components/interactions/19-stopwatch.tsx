"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useRef } from "react";
import Frame from "./Frame";
import { font, local, resting, sans, spring, TAU, tick, useScene, type Scene } from "./b-kit";

const name = "Stopwatch";
const hint = "tap start, lap · hold stop, reset";
const formula = "θ = 2π·⌊5t⌋ / 300   beat 5 Hz   hold 600 ms";

const HOLD = 0.6;

const clock = (t: number) => {
  const m = Math.floor(t / 60);
  const sec = t - m * 60;
  return `${String(m).padStart(2, "0")}:${sec.toFixed(2).padStart(5, "0")}`;
};

export default function Stopwatch() {
  const st = useRef({
    running: false,
    since: 0,
    banked: 0,
    laps: [] as number[],
    hand: { x: 0, v: 0 },
    pressed: false,
    pressAt: 0,
    downAt: { x: 0, y: 0 },
    fill: 0,
    fired: false,
  });

  const elapsed = () => {
    const p = st.current;
    return p.banked + (p.running ? (performance.now() - p.since) / 1000 : 0);
  };
  const toggle = () => {
    const p = st.current;
    if (p.running) {
      p.banked = elapsed();
      p.running = false;
    } else {
      p.since = performance.now();
      p.running = true;
    }
  };
  const reset = (flyback: boolean) => {
    const p = st.current;
    p.running = false;
    p.banked = 0;
    p.laps = [];
    if (!flyback) p.hand = { x: 0, v: 0 };
  };

  const step = (s: Scene, dt: number) => {
    const p = st.current;
    const { ctx, w, h, c } = s;
    const t = elapsed();
    const beat = Math.floor(t * 5) / 5;
    if (s.reduced) p.hand = { x: beat, v: 0 };
    else if (Math.abs(beat - p.hand.x) > 0.5) spring(p.hand, beat, 0.3, 0.85, dt);
    else spring(p.hand, beat, 0.07, 0.35, dt);

    if (p.pressed && !p.fired) {
      p.fill = Math.min(1, (performance.now() - p.pressAt) / 1000 / HOLD);
      if (p.fill >= 1) {
        p.fired = true;
        if (p.running) toggle();
        else reset(true);
      }
    } else if (!p.pressed && p.fill > 0) {
      p.fill = s.reduced ? 0 : Math.max(0, p.fill - dt / 0.2);
    }

    const R = Math.min(w * 0.34, h * 0.4);
    const cx = w * 0.42;
    const cy = h * 0.54;

    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 1;
    const crownY = cy - R * 1.08 + (p.pressed ? 3 : 0);
    ctx.strokeRect(cx - 9, crownY - 14, 18, 12);
    ctx.beginPath();
    ctx.moveTo(cx - 4, crownY - 2);
    ctx.lineTo(cx - 4, cy - R * 1.02);
    ctx.moveTo(cx + 4, crownY - 2);
    ctx.lineTo(cx + 4, cy - R * 1.02);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.02, 0, TAU);
    ctx.stroke();
    if (p.fill > 0) {
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.02, -Math.PI / 2, -Math.PI / 2 + p.fill * TAU);
      ctx.stroke();
    }

    ctx.lineCap = "round";
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    for (let i = 0; i < 300; i++) {
      const a = (i / 300) * TAU - Math.PI / 2;
      tick(ctx, cx, cy, a, R * (i % 25 === 0 ? 0.84 : i % 5 === 0 ? 0.89 : 0.94), R * 0.97);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = c.ink3;
    ctx.font = font(c, 10);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let k = 5; k <= 60; k += 5) {
      const a = (k / 60) * TAU - Math.PI / 2;
      ctx.fillText(String(k), cx + Math.cos(a) * R * 0.74, cy + Math.sin(a) * R * 0.74);
    }

    p.laps.forEach((lt, i) => {
      const a = ((lt % 60) / 60) * TAU - Math.PI / 2;
      const latest = i === p.laps.length - 1;
      ctx.strokeStyle = latest ? c.accent : c.ink2;
      ctx.lineWidth = latest ? 2 : 1;
      ctx.beginPath();
      tick(ctx, cx, cy, a, R * 1.06, R * (latest ? 1.18 : 1.13));
      ctx.stroke();
    });

    const sy = cy + R * 0.36;
    const sr = R * 0.2;
    ctx.strokeStyle = c.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, sy, sr, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = c.ink3;
    ctx.beginPath();
    for (let i = 0; i < 30; i++) tick(ctx, cx, sy, (i / 30) * TAU - Math.PI / 2, sr * (i % 5 === 0 ? 0.7 : 0.82), sr);
    ctx.stroke();
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    tick(ctx, cx, sy, ((t / 60 % 30) / 30) * TAU - Math.PI / 2, 0, sr * 0.85);
    ctx.stroke();

    ctx.fillStyle = c.ink;
    ctx.font = sans(c, Math.round(R * 0.17));
    ctx.fillText(clock(t), cx, cy - R * 0.32);

    const ha = (p.hand.x / 60) * TAU - Math.PI / 2;
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    tick(ctx, cx, cy, ha, -R * 0.18, R * 0.95);
    ctx.stroke();
    ctx.fillStyle = c.ink;
    ctx.strokeStyle = c.paper;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, TAU);
    ctx.fill();
    ctx.stroke();

    const lx = w - 12;
    ctx.textAlign = "right";
    ctx.font = font(c, 10);
    const shown = p.laps.slice(-5);
    shown.forEach((lt, i) => {
      const idx = p.laps.length - shown.length + i;
      const split = lt - (idx > 0 ? p.laps[idx - 1] : 0);
      ctx.fillStyle = i === shown.length - 1 ? c.ink : c.ink3;
      ctx.fillText(`L${idx + 1}  ${clock(split)}`, lx, h * 0.2 + i * 16);
    });

    const last = p.laps.length ? t - p.laps[p.laps.length - 1] : t;
    s.say(`${clock(t)}  lap ${p.laps.length}  Δ ${clock(last)}  ${p.running ? "run" : "stop"}`);
    return p.running || p.pressed || p.fill > 0 || !resting(p.hand, beat, 1e-4);
  };

  const { canvas, readout, wake } = useScene(step);

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    e.currentTarget.setPointerCapture(e.pointerId);
    p.pressed = true;
    p.fired = false;
    p.pressAt = performance.now();
    p.downAt = local(e);
    wake();
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    if (!p.pressed) return;
    const q = local(e);
    if (Math.hypot(q.x - p.downAt.x, q.y - p.downAt.y) > 10) {
      p.pressed = false;
      p.fired = true;
      wake();
    }
  };
  const up = () => {
    const p = st.current;
    if (!p.pressed) return;
    p.pressed = false;
    if (!p.fired) {
      if (p.running) p.laps.push(elapsed());
      else toggle();
    }
    wake();
  };
  const cancel = () => {
    st.current.pressed = false;
    wake();
  };
  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const k = e.key.toLowerCase();
    if (k === " " || k === "enter") toggle();
    else if (k === "l" && st.current.running) st.current.laps.push(elapsed());
    else if (k === "r" || k === "escape") reset(false);
    else return;
    e.preventDefault();
    wake();
  };

  return (
    <Frame n={19} name={name} hint={hint} formula={formula} readout={<span ref={readout}>{"00:00.00  lap 0  Δ 00:00.00  stop"}</span>}>
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="Stopwatch. Space starts and stops, L records a lap, R resets."
        style={{ cursor: "pointer" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={cancel}
        onKeyDown={key}
      />
    </Frame>
  );
}
