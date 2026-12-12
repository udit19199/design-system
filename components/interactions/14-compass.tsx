"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { useRef } from "react";
import Frame from "./Frame";
import { font, grab, letGo, local, signed, TAU, tick, useScene, Velocity, type Scene } from "./b-kit";

const name = "Compass";
const hint = "spin the card · move the magnet";
const formula = "θ″ = −k·sin(θ − φ) − c·θ′   ζ = 0.22";

const K = (TAU / 0.9) ** 2;
const C = 2 * 0.22 * Math.sqrt(K);
const CARD = ["N", "3", "6", "E", "12", "15", "S", "21", "24", "W", "30", "33"];
const deg = (r: number) => (((r * 180) / Math.PI) % 360 + 360) % 360;

export default function Compass() {
  const st = useRef({
    th: 0,
    om: 0,
    phi: 0,
    mode: "" as "" | "spin" | "magnet",
    offset: 0,
    lastA: 0,
    vel: new Velocity(),
    cx: 0,
    cy: 0,
    R: 1,
  });

  const step = (s: Scene, dt: number) => {
    const p = st.current;
    const { ctx, w, h, c } = s;
    if (p.mode !== "spin") {
      if (s.reduced) {
        p.th = p.phi + TAU * Math.round((p.th - p.phi) / TAU);
        p.om = 0;
      } else {
        const n = Math.max(1, Math.ceil(dt * 480));
        const hh = dt / n;
        for (let i = 0; i < n; i++) {
          p.om += (-K * Math.sin(p.th - p.phi) - C * p.om) * hh;
          p.th += p.om * hh;
        }
      }
    }

    const R = Math.min(w, h) * 0.36;
    const cx = w / 2;
    const cy = h / 2;
    Object.assign(p, { cx, cy, R });

    ctx.lineCap = "round";
    ctx.strokeStyle = c.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.08, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.22, 0, TAU);
    ctx.setLineDash([1, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(p.th);
    ctx.strokeStyle = c.ink;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    for (let i = 0; i < 72; i++) tick(ctx, 0, 0, (i / 72) * TAU - Math.PI / 2, R * (i % 6 === 0 ? 0.86 : 0.92), R);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    CARD.forEach((label, i) => {
      const a = (i / 12) * TAU;
      ctx.save();
      ctx.rotate(a);
      ctx.translate(0, -R * 0.74);
      const cardinal = i % 3 === 0;
      ctx.font = font(c, cardinal ? 13 : 9, cardinal ? 500 : 400);
      ctx.fillStyle = i === 0 ? c.accent : cardinal ? c.ink : c.ink3;
      ctx.fillText(label, 0, 0);
      ctx.restore();
    });
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -R * 0.6);
    ctx.lineTo(0, -R * 0.12);
    ctx.stroke();
    ctx.strokeStyle = c.ink3;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, R * 0.12);
    ctx.lineTo(0, R * 0.6);
    ctx.moveTo(-R * 0.5, 0);
    ctx.lineTo(-R * 0.12, 0);
    ctx.moveTo(R * 0.12, 0);
    ctx.lineTo(R * 0.5, 0);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - R * 1.02);
    ctx.lineTo(cx, cy - R * 1.16);
    ctx.stroke();
    ctx.fillStyle = c.ink;
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, TAU);
    ctx.fill();

    const ma = p.phi - Math.PI / 2;
    const mx = cx + Math.cos(ma) * R * 1.22;
    const my = cy + Math.sin(ma) * R * 1.22;
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.arc(mx, my, p.mode === "magnet" ? 5 : 4, 0, TAU);
    ctx.fill();

    const hdg = deg(-p.th);
    const err = (deg(p.th - p.phi + Math.PI) - 180);
    ctx.fillStyle = c.ink3;
    ctx.font = font(c, 9);
    ctx.textAlign = "left";
    ctx.fillText("HDG", 14, h - 30);
    ctx.fillStyle = c.ink;
    ctx.font = font(c, 15, 500);
    ctx.fillText(`${Math.round(hdg) % 360}`.padStart(3, "0") + "°", 14, h - 14);

    s.say(`hdg ${String(Math.round(hdg) % 360).padStart(3, "0")}°  ω ${signed((p.om * 180) / Math.PI, 0).padStart(5)}°/s  Δ ${signed(err).padStart(6)}°`);
    return p.mode === "spin" || Math.abs(Math.sin(p.th - p.phi)) > 2e-4 || Math.cos(p.th - p.phi) < 0 || Math.abs(p.om) > 2e-3;
  };

  const { canvas, readout, wake } = useScene(step);

  const bearing = (x: number, y: number) => Math.atan2(x - st.current.cx, -(y - st.current.cy));
  const unwrap = (a: number, near: number) => a + TAU * Math.round((near - a) / TAU);

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    const { x, y } = local(e);
    grab(e);
    const b = bearing(x, y);
    if (Math.hypot(x - p.cx, y - p.cy) < p.R * 1.05) {
      p.mode = "spin";
      p.lastA = b;
      p.offset = p.th - b;
      p.om = 0;
      p.vel.reset(p.th);
    } else {
      p.mode = "magnet";
      p.phi = unwrap(b, p.phi);
    }
    wake();
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    const { x, y } = local(e);
    const b = bearing(x, y);
    const inside = Math.hypot(x - p.cx, y - p.cy) < p.R * 1.05;
    if (!p.mode) e.currentTarget.style.cursor = inside ? "grab" : "crosshair";
    if (p.mode === "spin") {
      const a = unwrap(b, p.lastA);
      p.lastA = a;
      p.th = a + p.offset;
      p.vel.push(p.th);
    } else if (p.mode === "magnet" || (e.pointerType === "mouse" && !inside)) {
      p.phi = unwrap(b, p.phi);
    } else return;
    wake();
  };
  const up = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = st.current;
    if (!p.mode) return;
    letGo(e);
    if (p.mode === "spin") p.om = p.vel.get();
    p.mode = "";
    wake();
  };
  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    st.current.phi += (d * (e.shiftKey ? 90 : 15) * Math.PI) / 180;
    wake();
  };

  return (
    <Frame n={14} name={name} hint={hint} formula={formula} readout={<span ref={readout}>{"hdg 000°  ω    +0°/s  Δ   +0.0°"}</span>}>
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="Compass. Left and right arrows move the magnet 15 degrees, Shift for 90."
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      />
    </Frame>
  );
}
