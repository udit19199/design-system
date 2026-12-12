"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useRef } from "react";
import Frame from "./Frame";
import { band, font, grab, letGo, local, TAU, useScene, type Scene } from "./b-kit";

const name = "Oscilloscope";
const hint = "pull the trace · let go";
const formula = "y = Σ bₙ sin(nπx) cos(nω₁t) e^(−γₙt)   bₙ ∝ sin(nπp) / n²";

const N = 16;
const W1 = TAU * 0.9;
const gamma = (n: number) => 0.8 + 0.045 * n * n;

export default function Oscilloscope() {
  const st = useRef({
    b: new Float64Array(N + 1),
    t: 0,
    live: false,
    drag: false,
    p: 0.3,
    hy: 0,
    y0: 0,
    base: 0,
    amp: 0,
    gx: 0,
    gw: 1,
    cy: 0,
    gh: 1,
  });

  const at = (x: number) => {
    const p = st.current;
    if (p.drag) return x < p.p ? (p.hy * x) / p.p : (p.hy * (1 - x)) / (1 - p.p);
    if (!p.live) return 0;
    let y = 0;
    for (let n = 1; n <= N; n++) y += p.b[n] * Math.sin(n * Math.PI * x) * Math.cos(n * W1 * p.t) * Math.exp(-gamma(n) * p.t);
    return y;
  };

  const step = (s: Scene, dt: number) => {
    const p = st.current;
    const { ctx, w, h, c } = s;
    if (p.live) p.t += dt;

    const gx = 18;
    const gw = w - 36;
    const gh = h - 36;
    const gy = 18;
    const cy = gy + gh / 2;
    Object.assign(p, { gx, gw, cy, gh });

    ctx.fillStyle = c.ink3;
    for (let i = 0; i <= 10; i++) {
      for (let j = 0; j <= 8; j++) {
        const x = gx + (gw * i) / 10;
        const y = gy + (gh * j) / 8;
        ctx.fillRect(x - 0.5, y - 0.5, 1, 1);
      }
    }
    ctx.globalAlpha = 0.5;
    for (let i = 0; i <= 50; i++) ctx.fillRect(gx + (gw * i) / 50 - 0.5, cy - 2, 1, 4);
    for (let j = 0; j <= 40; j++) ctx.fillRect(gx + gw / 2 - 2, gy + (gh * j) / 40 - 0.5, 4, 1);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = c.lineSoft;
    ctx.lineWidth = 1;
    ctx.strokeRect(gx, gy, gw, gh);

    const cols = Math.ceil(gw / 2);
    let peak = 0;
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 1.5;
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (let i = 0; i <= cols; i++) {
      const x = i / cols;
      const y = at(x);
      peak = Math.max(peak, Math.abs(y));
      if (i === 0) ctx.moveTo(gx, cy - y);
      else ctx.lineTo(gx + x * gw, cy - y);
    }
    ctx.stroke();
    p.amp = peak;

    ctx.strokeStyle = c.ink2;
    ctx.beginPath();
    ctx.moveTo(gx + p.p * gw, gy + gh);
    ctx.lineTo(gx + p.p * gw, gy + gh - 6);
    ctx.stroke();

    const sx = gx + gw - 8;
    const sb = gy + gh - 8;
    const bw = 4;
    ctx.fillStyle = c.ink2;
    const decay = p.drag ? 0 : p.t;
    for (let n = 1; n <= N; n++) {
      const mag = p.drag ? harmonic(n, p.p, p.hy) : p.live ? p.b[n] * Math.exp(-gamma(n) * decay) : 0;
      const bh = Math.min(gh * 0.25, Math.abs(mag) * 0.6);
      ctx.fillRect(sx - (N - n + 1) * (bw + 2), sb - bh, bw, Math.max(1, bh));
    }
    ctx.fillStyle = c.ink3;
    ctx.font = font(c, 8);
    ctx.textAlign = "right";
    ctx.fillText("n = 1…16", sx, sb - gh * 0.25 - 8);
    ctx.textAlign = "left";
    ctx.fillText("CH1  STRING", gx + 6, gy + 12);

    if (p.live && !p.drag && (peak < 0.15 || s.reduced)) {
      p.live = false;
      p.amp = 0;
    }
    s.say(`A ${p.amp.toFixed(1).padStart(5)} px  pluck ${p.p.toFixed(2)}  t ${(p.drag ? 0 : p.t).toFixed(2).padStart(5)} s  f₁ 0.90 Hz`);
    return p.drag || p.live;
  };

  const { canvas, readout, wake } = useScene(step);

  const release = (hy: number) => {
    const p = st.current;
    for (let n = 1; n <= N; n++) p.b[n] = harmonic(n, p.p, hy);
    p.t = 0;
    p.live = Math.abs(hy) > 0.5;
  };

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    const { x, y } = local(e);
    grab(e);
    const px = Math.min(0.95, Math.max(0.05, (x - p.gx) / p.gw));
    const caught = at(px);
    p.p = px;
    p.y0 = y;
    p.base = caught;
    p.hy = caught;
    p.drag = true;
    wake();
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    if (!p.drag) return;
    const lim = p.gh * 0.42;
    p.hy = band(p.base - (local(e).y - p.y0), -lim, lim, lim * 0.5);
    wake();
  };
  const up = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    if (!p.drag) return;
    letGo(e, "ns-resize");
    p.drag = false;
    release(p.hy);
    wake();
  };
  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const p = st.current;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      p.p = Math.min(0.95, Math.max(0.05, p.p + (e.key === "ArrowLeft" ? -0.05 : 0.05)));
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      release(p.gh * 0.25);
    } else return;
    wake();
  };

  return (
    <Frame n={17} name={name} hint={hint} formula={formula} readout={<span ref={readout}>{"A   0.0 px  pluck 0.30  t  0.00 s  f₁ 0.90 Hz"}</span>}>
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="Oscilloscope string. Space plucks, left and right arrows move the pluck point."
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

function harmonic(n: number, p: number, hy: number) {
  return ((2 * hy) / (n * n * Math.PI * Math.PI * p * (1 - p))) * Math.sin(n * Math.PI * p);
}
