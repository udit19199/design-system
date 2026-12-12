"use client";

import { useEffect, useRef } from "react";
import Frame from "./Frame";

const COLS = 6;
const ROWS = 4;
const KINDS = ["blank", "hatch", "dot", "ring", "cross", "half", "ink"];
const START = [0, 1, 0, 2, 0, 6, 6, 0, 4, 0, 5, 0, 0, 3, 0, 0, 0, 1, 5, 0, 2, 0, 6, 0];
const HOLD = 500;
const WOBBLE = 10;

type Cell = { fill: number; s: number; v: number };

export default function DetentFill() {
  const ref = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const css = getComputedStyle(cv);
    const col = (n: string) => css.getPropertyValue(n).trim();
    const C = { ink: col("--ink"), ink3: col("--ink-3"), line: col("--line"), acc: col("--accent"), bg: col("--bg"), paper: col("--paper") };
    const mono = col("--plex");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const cells: Cell[] = START.map((fill) => ({ fill, s: 1, v: 0 }));
    let accent = 15;
    let focus = 15;
    let keyFocus = false;
    let presses = 0;
    let w = 0;
    let h = 0;
    let ox = 0;
    let oy = 0;
    let cw = 0;
    let ch = 0;
    const gap = 3;
    let raf = 0;
    let last = 0;
    let visible = true;
    let press: { id: number; i: number; x0: number; y0: number; t0: number; over: boolean; held: boolean; still: boolean } | null = null;
    let holdP = 0;

    const name = (i: number) => String.fromCharCode(65 + Math.floor(i / COLS)) + ((i % COLS) + 1);

    const report = () => {
      const i = press ? press.i : focus;
      const kind = i === accent ? "accent" : KINDS[cells[i].fill];
      out.current!.textContent = `cell ${name(i)} · fill ${kind.padEnd(6)} ${String(cells[i].fill + 1)}/7 · presses ${String(presses).padStart(3, "0")} · hold ${(holdP * 0.5).toFixed(2)}s`;
    };

    const fill = (k: number, x: number, y: number, cw: number, ch: number) => {
      const m = Math.min(cw, ch);
      ctx.fillStyle = C.ink;
      ctx.strokeStyle = C.ink;
      if (k === 1) {
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let d = -ch; d < cw; d += 5) {
          ctx.moveTo(x + d, y + ch);
          ctx.lineTo(x + d + ch, y);
        }
        ctx.stroke();
      } else if (k === 2) {
        for (let py = y + 3.5; py < y + ch - 1; py += 5) for (let px = x + 3.5; px < x + cw - 1; px += 5) ctx.fillRect(px - 0.75, py - 0.75, 1.5, 1.5);
      } else if (k === 3) {
        ctx.lineWidth = Math.max(1, m * 0.08);
        ctx.beginPath();
        ctx.arc(x + cw / 2, y + ch / 2, m * 0.3, 0, Math.PI * 2);
        ctx.stroke();
      } else if (k === 4) {
        ctx.lineWidth = Math.max(1, m * 0.08);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + cw, y + ch);
        ctx.moveTo(x + cw, y);
        ctx.lineTo(x, y + ch);
        ctx.stroke();
      } else if (k === 5) {
        ctx.fillRect(x, y, cw / 2, ch);
      } else if (k === 6) {
        ctx.fillRect(x, y, cw, ch);
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.font = `${Math.max(7, Math.min(9, cw * 0.11))}px ${mono}`;
      ctx.textBaseline = "alphabetic";
      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        const x = ox + (i % COLS) * (cw + gap);
        const y = oy + Math.floor(i / COLS) * (ch + gap);
        ctx.save();
        ctx.translate(x + cw / 2, y + ch / 2);
        ctx.scale(c.s, c.s);
        ctx.translate(-cw / 2, -ch / 2);
        ctx.fillStyle = C.paper;
        ctx.fillRect(0, 0, cw, ch);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, cw, ch);
        ctx.clip();
        if (i === accent) {
          ctx.fillStyle = C.acc;
          ctx.fillRect(0, 0, cw, ch);
        } else fill(c.fill, 0, 0, cw, ch);
        ctx.restore();
        ctx.lineWidth = 1;
        ctx.strokeStyle = i === accent ? C.acc : c.fill === 6 ? C.ink : C.line;
        ctx.strokeRect(0.5, 0.5, cw - 1, ch - 1);
        const solid = i === accent || c.fill === 6;
        ctx.fillStyle = solid ? C.paper : C.ink3;
        ctx.globalAlpha = solid ? 0.6 : 1;
        ctx.fillText(name(i), 4, ch - 4);
        ctx.globalAlpha = 1;
        if (press && press.i === i && press.over) {
          for (let k = 0; k < 7; k++) {
            ctx.fillStyle = k === c.fill ? C.acc : C.ink3;
            ctx.fillRect(cw - 6 - (6 - k) * 5, 5, k === c.fill ? 3 : 2, k === c.fill ? 3 : 2);
          }
          if (holdP > 0) {
            ctx.strokeStyle = C.acc;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(1, ch - 1);
            ctx.lineTo(1 + (cw - 2) * holdP, ch - 1);
            ctx.stroke();
          }
        }
        if (keyFocus && focus === i) {
          ctx.strokeStyle = C.acc;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(-2.5, -2.5, cw + 5, ch + 5);
        }
        ctx.restore();
      }
    };

    const step = (t: number) => {
      const dt = Math.min(0.032, (t - (last || t)) / 1000);
      last = t;
      let moving = false;
      if (press && press.over && !press.held && press.still) {
        holdP = Math.min(1, (t - press.t0) / HOLD);
        if (holdP >= 1) {
          press.held = true;
          accent = press.i;
          cells[press.i].v += reduce ? 0 : 3;
          holdP = 0;
        }
        moving = true;
      } else if (holdP > 0) {
        holdP = reduce ? 0 : Math.max(0, holdP - dt / 0.2);
        moving = true;
      }
      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        const pressed = press !== null && press.i === i && press.over && !press.held;
        const target = pressed ? 0.94 : 1;
        if (reduce) {
          c.s = target;
          c.v = 0;
          continue;
        }
        const k = pressed ? 900 : 520;
        const z = pressed ? 1 : 0.8;
        c.v += (k * (target - c.s) - 2 * z * Math.sqrt(k) * c.v) * dt;
        c.s += c.v * dt;
        if (Math.abs(target - c.s) > 0.0005 || Math.abs(c.v) > 0.005) moving = true;
        else {
          c.s = target;
          c.v = 0;
        }
      }
      return moving;
    };

    const tick = (t: number) => {
      raf = 0;
      const moving = step(t);
      draw();
      report();
      if (moving && visible) raf = requestAnimationFrame(tick);
      else last = 0;
    };
    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(tick);
    };

    const resize = () => {
      const r = cv.getBoundingClientRect();
      const dpr = devicePixelRatio || 1;
      w = r.width;
      h = r.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const px = w * 0.06;
      const py = h * 0.07;
      cw = (w - px * 2 - gap * (COLS - 1)) / COLS;
      ch = (h - py * 2 - gap * (ROWS - 1)) / ROWS;
      ox = px;
      oy = py;
      draw();
    };

    const hit = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      const x = e.clientX - r.left - ox;
      const y = e.clientY - r.top - oy;
      const cx = Math.floor(x / (cw + gap));
      const cy = Math.floor(y / (ch + gap));
      if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS) return -1;
      if (x - cx * (cw + gap) > cw || y - cy * (ch + gap) > ch) return -1;
      return cy * COLS + cx;
    };

    const down = (e: PointerEvent) => {
      if (press || e.button !== 0) return;
      const i = hit(e);
      if (i < 0) return;
      cv.setPointerCapture(e.pointerId);
      keyFocus = false;
      focus = i;
      press = { id: e.pointerId, i, x0: e.clientX, y0: e.clientY, t0: performance.now(), over: true, held: false, still: true };
      kick();
    };
    const move = (e: PointerEvent) => {
      if (!press || e.pointerId !== press.id) return;
      if (Math.hypot(e.clientX - press.x0, e.clientY - press.y0) > WOBBLE) press.still = false;
      const over = hit(e) === press.i;
      if (over !== press.over) {
        press.over = over;
        kick();
      }
    };
    const up = (e: PointerEvent) => {
      if (!press || e.pointerId !== press.id) return;
      const c = cells[press.i];
      if (press.over && !press.held) {
        if (press.i !== accent) c.fill = (c.fill + 1) % KINDS.length;
        presses++;
      }
      press = null;
      kick();
    };
    const cancel = (e: PointerEvent) => {
      if (press && e.pointerId === press.id) {
        press = null;
        kick();
      }
    };
    const key = (e: KeyboardEvent) => {
      const dx = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      const dy = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
      if (dx || dy) {
        const x = Math.min(COLS - 1, Math.max(0, (focus % COLS) + dx));
        const y = Math.min(ROWS - 1, Math.max(0, Math.floor(focus / COLS) + dy));
        focus = y * COLS + x;
      } else if (e.key === "Enter" || e.key === " ") {
        const c = cells[focus];
        if (focus !== accent) c.fill = (c.fill + (e.shiftKey ? KINDS.length - 1 : 1)) % KINDS.length;
        presses++;
      } else if (e.key === "a" || e.key === "A") {
        accent = focus;
      } else return;
      e.preventDefault();
      keyFocus = true;
      draw();
      report();
    };
    const blur = () => {
      keyFocus = false;
      draw();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) kick();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
    });
    io.observe(cv);
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", cancel);
    cv.addEventListener("keydown", key);
    cv.addEventListener("blur", blur);
    report();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", cancel);
      cv.removeEventListener("keydown", key);
      cv.removeEventListener("blur", blur);
    };
  }, []);

  return (
    <Frame
      n={31}
      name="Detent Fill"
      hint="press to cycle · hold to move the accent"
      formula="fill′ = (fill + 1) mod 7 · hold ≥ 500 ms → accent"
      readout={<span ref={out}>cell C4 · fill accent 1/7 · presses 000 · hold 0.00s</span>}
    >
      <canvas ref={ref} tabIndex={0} aria-label="Module grid. Arrow keys move, Enter cycles the fill, A moves the accent." />
    </Frame>
  );
}
