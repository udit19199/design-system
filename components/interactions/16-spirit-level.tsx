"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useRef } from "react";
import Frame from "./Frame";
import { band, font, grab, letGo, local, resting, signed, spring, useScene, type Scene } from "./b-kit";

const name = "Spirit level";
const hint = "drag an end to tilt";
const formula = "x″ = −(g/R)(x − R·sin α) − c·x′   R = 1.4 m";

const RAD = Math.PI / 180;
const LIMIT = 6 * RAD;
const PX_PER_DEG = 24;

export default function SpiritLevel() {
  const st = useRef({
    tilt: { x: 1.2 * RAD, v: 0 },
    bubble: { x: -1.2 * PX_PER_DEG, v: 0 },
    drag: false,
    a0: 0,
    y0: 0,
    arm: 1,
    cx: 0,
    cy: 0,
  });

  const step = (s: Scene, dt: number) => {
    const p = st.current;
    const { ctx, w, h, c } = s;
    const halfVial = Math.min(w * 0.16, 76);
    const bubbleLen = halfVial * 0.42;
    const room = halfVial - bubbleLen / 2;
    const snap = !p.drag && Math.abs(p.tilt.x) < 0.15 * RAD;
    if (snap) {
      if (s.reduced) p.tilt = { x: 0, v: 0 };
      else spring(p.tilt, 0, 0.18, 0.7, dt);
    }
    const want = -(p.tilt.x / RAD) * PX_PER_DEG;
    if (s.reduced) p.bubble = { x: Math.max(-room, Math.min(room, want)), v: 0 };
    else {
      spring(p.bubble, want, 0.55, 0.6, dt);
      if (Math.abs(p.bubble.x) > room) {
        p.bubble.x = Math.sign(p.bubble.x) * room;
        p.bubble.v *= -0.2;
      }
    }

    const cx = w / 2;
    const cy = h * 0.5;
    Object.assign(p, { cx, cy });
    const L = w * 0.4;
    const T = Math.min(h * 0.1, 34);

    ctx.strokeStyle = c.ink3;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 6]);
    ctx.beginPath();
    ctx.moveTo(w * 0.04, cy);
    ctx.lineTo(w * 0.96, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = c.ink2;
    ctx.beginPath();
    ctx.moveTo(cx, cy + T * 0.8);
    ctx.lineTo(cx - 8, cy + T * 0.8 + 14);
    ctx.lineTo(cx + 8, cy + T * 0.8 + 14);
    ctx.closePath();
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(p.tilt.x);
    ctx.strokeStyle = c.ink;
    ctx.strokeRect(-L, -T / 2, L * 2, T);
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    const step5 = (L * 2) / 60;
    for (let i = 0; i <= 60; i++) {
      const x = -L + i * step5;
      ctx.moveTo(x, T / 2);
      ctx.lineTo(x, T / 2 - (i % 10 === 0 ? 8 : i % 5 === 0 ? 5 : 3));
    }
    ctx.stroke();
    ctx.globalAlpha = 1;

    const vh = T * 0.46;
    ctx.strokeStyle = c.ink2;
    ctx.beginPath();
    ctx.roundRect(-halfVial, -vh / 2, halfVial * 2, vh, vh / 2);
    ctx.stroke();
    const level = Math.abs(p.tilt.x) < 0.05 * RAD && Math.abs(p.bubble.x) < 1;
    ctx.strokeStyle = level ? c.accent : c.ink;
    ctx.beginPath();
    for (const sx of [-1, 1]) {
      ctx.moveTo((sx * bubbleLen) / 2, -vh / 2 - 3);
      ctx.lineTo((sx * bubbleLen) / 2, vh / 2 + 3);
    }
    ctx.stroke();
    const squash = Math.max(0, Math.abs(want) - room) * 0.15;
    const bl = Math.max(bubbleLen * 0.6, bubbleLen - squash);
    const bx = p.bubble.x + Math.sign(p.bubble.x) * (bubbleLen - bl) / 2;
    const bh = vh * 0.7;
    ctx.fillStyle = c.accent;
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.roundRect(bx - bl / 2, -bh / 2, bl, bh, bh / 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = c.accent;
    ctx.stroke();

    ctx.fillStyle = c.ink3;
    ctx.font = font(c, 8);
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText("0.5 MM/M", -L + 18, 0);
    ctx.fillStyle = c.ink;
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(sx * (L - 10), 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const deg = p.tilt.x / RAD;
    ctx.strokeStyle = c.ink2;
    ctx.lineWidth = 1;
    ctx.beginPath();
    const ar = L * 0.8;
    ctx.arc(cx, cy, ar, Math.min(0, p.tilt.x), Math.max(0, p.tilt.x));
    ctx.stroke();
    ctx.fillStyle = c.ink2;
    ctx.font = font(c, 10);
    ctx.textAlign = "right";
    ctx.fillText(`${signed(deg, 2)}°`, w - 14, h * 0.16);

    ctx.fillStyle = level ? c.accent : c.ink3;
    ctx.font = font(c, 9);
    ctx.textAlign = "center";
    ctx.fillText(level ? "LEVEL" : "", cx, h * 0.16);

    const mm = Math.tan(p.tilt.x) * 1000;
    s.say(`${signed(deg, 2).padStart(6)}°  ${signed(mm, 1).padStart(6)} mm/m  bubble ${signed(p.bubble.x / PX_PER_DEG, 2).padStart(6)}`);
    return p.drag || (snap && !resting(p.tilt, 0, 1e-5)) || !resting(p.bubble, want, 0.02);
  };

  const { canvas, readout, wake } = useScene(step);

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    const { x, y } = local(e);
    grab(e);
    p.drag = true;
    p.a0 = p.tilt.x;
    p.y0 = y;
    p.tilt.v = 0;
    const dx = x - p.cx;
    p.arm = Math.sign(dx || 1) * Math.max(60, Math.abs(dx));
    wake();
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    if (!p.drag) return;
    p.tilt.x = band(p.a0 + Math.atan((local(e).y - p.y0) / p.arm), -LIMIT, LIMIT, 3 * RAD);
    wake();
  };
  const up = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    if (!p.drag) return;
    letGo(e, "ns-resize");
    p.drag = false;
    p.tilt.x = Math.max(-LIMIT, Math.min(LIMIT, p.tilt.x));
    wake();
  };
  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const p = st.current;
    const d = e.key === "ArrowUp" || e.key === "ArrowRight" ? -1 : e.key === "ArrowDown" || e.key === "ArrowLeft" ? 1 : 0;
    if (!d && e.key !== "Home") return;
    e.preventDefault();
    p.tilt = { x: e.key === "Home" ? 0 : Math.max(-LIMIT, Math.min(LIMIT, p.tilt.x + d * (e.shiftKey ? 1 : 0.1) * RAD)), v: 0 };
    wake();
  };

  return (
    <Frame n={16} name={name} hint={hint} formula={formula} readout={<span ref={readout}>{" +1.20°   +20.9 mm/m  bubble  −1.20"}</span>}>
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="Spirit level. Arrow keys tilt 0.1 degree, Shift for 1 degree, Home levels it."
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
