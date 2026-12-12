"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useRef } from "react";
import Frame from "./Frame";
import { band, font, grab, letGo, local, resting, spring, TAU, useScene, Velocity, type Scene } from "./b-kit";

const name = "Seismograph";
const hint = "drag to shake · flick for a quake";
const formula = "x″ = −ω₀²(x − u) − 2ζω₀(x′ − u′)   ω₀ = 2π·1.0  ζ = 0.25";

const ROWS = 7;
const COLS = 320;
const ROW_T = 8;
const W0 = TAU * 1.0;
const ZETA = 0.25;

export default function Seismograph() {
  const st = useRef({
    u: { x: 0, v: 0 },
    m: { x: 0, v: 0 },
    drag: false,
    y0: 0,
    u0: 0,
    lastU: 0,
    vel: new Velocity(),
    rows: Array.from({ length: ROWS }, () => new Float32Array(COLS).fill(NaN)),
    col: 0,
    spd: 0,
    quiet: 2,
    clock: 0,
    turns: 0,
    sp: 40,
  });

  const step = (s: Scene, dt: number) => {
    const p = st.current;
    const { ctx, w, h, c } = s;
    p.clock += dt;

    if (p.drag) {
      p.u.v = (p.u.x - p.lastU) / Math.max(dt, 1e-3);
      p.lastU = p.u.x;
    } else if (s.reduced) p.u = { x: 0, v: 0 };
    else spring(p.u, 0, 0.45, 0.3, dt);

    let r: number;
    if (s.reduced) {
      p.m = { ...p.u };
      r = p.u.x;
    } else {
      const n = Math.max(1, Math.ceil(dt * 480));
      const hh = dt / n;
      for (let i = 0; i < n; i++) {
        p.m.v += (-W0 * W0 * (p.m.x - p.u.x) - 2 * ZETA * W0 * (p.m.v - p.u.v)) * hh;
        p.m.x += p.m.v * hh;
      }
      r = p.u.x - p.m.x;
    }

    const active = p.drag || Math.abs(r) > 0.3 || Math.abs(p.u.x) > 0.3 || Math.abs(p.u.v) > 3;
    p.quiet = active ? 0 : p.quiet + dt;
    const want = p.quiet < 1.6 ? 1 : 0;
    p.spd = s.reduced ? want : p.spd + (want - p.spd) * (1 - Math.exp(-dt / 0.25));
    if (p.spd < 0.002 && want === 0) p.spd = 0;

    const micro = p.spd * 0.35 * (Math.sin(p.clock * 7.1) + 0.6 * Math.sin(p.clock * 11.3 + 1.7));
    const prev = p.col;
    p.col += (p.spd * dt * COLS) / ROW_T;
    for (let k = Math.floor(prev); k <= Math.floor(p.col); k++) {
      if (k >= COLS) {
        p.rows.shift();
        p.rows.push(new Float32Array(COLS).fill(NaN));
        p.col -= COLS;
        p.turns++;
        break;
      }
      p.rows[ROWS - 1][k] = r + micro;
    }

    const left = 44;
    const right = w - 14;
    const top = 14;
    const sp = (h - 28) / ROWS;
    p.sp = sp;
    const width = right - left;
    const lim = sp * 1.6;

    ctx.font = font(c, 8);
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    let peak = 0;
    for (let i = 0; i < ROWS; i++) {
      const base = top + sp * (i + 0.5);
      const row = p.rows[i];
      const current = i === ROWS - 1;
      ctx.strokeStyle = c.lineSoft;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(left, base);
      ctx.lineTo(right, base);
      ctx.stroke();
      ctx.fillStyle = c.ink3;
      ctx.fillText(`${-(ROWS - 1 - i) * ROW_T}s`, left - 8, base);

      ctx.strokeStyle = current ? c.accent : c.ink3;
      ctx.lineWidth = current ? 1.25 : 1;
      ctx.beginPath();
      let pen = false;
      for (let k = 0; k < COLS; k++) {
        const v = row[k];
        if (Number.isNaN(v)) {
          pen = false;
          continue;
        }
        if (current) peak = Math.max(peak, Math.abs(v));
        const x = left + (k / COLS) * width;
        const y = base - Math.max(-lim, Math.min(lim, v));
        if (pen) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
        pen = true;
      }
      ctx.stroke();
    }

    ctx.fillStyle = c.ink3;
    for (let k = 0; k <= ROW_T; k++) ctx.fillRect(left + (k / ROW_T) * width - 0.5, top - 4, 1, 4);

    const base = top + sp * (ROWS - 0.5);
    const px = left + (p.col / COLS) * width;
    ctx.strokeStyle = c.ink3;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px, base - sp / 2);
    ctx.lineTo(px, base + sp / 2);
    ctx.stroke();
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.arc(px, base - Math.max(-lim, Math.min(lim, r + micro)), 2.5, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(4, base - p.u.x);
    ctx.lineTo(14, base - p.u.x);
    ctx.stroke();

    const ml = peak > 0.5 ? Math.log10(peak) + 1 : 0;
    s.say(`ML ${ml.toFixed(1)}  peak ${peak.toFixed(1).padStart(5)} px  drum ${(p.spd * 100).toFixed(0).padStart(3)}%  rev ${p.turns}`);
    return p.drag || p.spd > 0 || !resting(p.u, 0, 0.05);
  };

  const { canvas, readout, wake } = useScene(step);

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    grab(e);
    p.drag = true;
    p.y0 = local(e).y;
    p.u0 = p.u.x;
    p.lastU = p.u.x;
    p.vel.reset(p.u.x);
    p.quiet = 0;
    wake();
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    if (!p.drag) return;
    const lim = p.sp * 0.8;
    p.u.x = band(p.u0 - (local(e).y - p.y0), -lim, lim, lim * 0.6);
    p.vel.push(p.u.x);
    wake();
  };
  const up = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    if (!p.drag) return;
    letGo(e, "ns-resize");
    p.drag = false;
    p.u.v = p.vel.get();
    wake();
  };
  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    st.current.u.v += 500;
    st.current.quiet = 0;
    wake();
  };

  return (
    <Frame n={18} name={name} hint={hint} formula={formula} readout={<span ref={readout}>{"ML 0.0  peak   0.0 px  drum   0%  rev 0"}</span>}>
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="Seismograph drum. Space knocks the ground."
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
