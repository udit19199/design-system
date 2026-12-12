"use client";

import { useEffect, useRef } from "react";
import Frame from "./Frame";

const COLS = 24;
const BRUSHES = ["erase", "hatch", "dot", "ring", "half", "ink"];
const GROW = 160;
const DRY = 300;

export default function FillBrush() {
  const ref = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const css = getComputedStyle(cv);
    const col = (n: string) => css.getPropertyValue(n).trim();
    const C = { ink: col("--ink"), ink3: col("--ink-3"), line: col("--line"), soft: col("--line-soft"), acc: col("--accent") };
    const mono = col("--plex");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let rows = 0;
    let pitch = 0;
    let ox = 0;
    let oy = 0;
    let fills = new Uint8Array(0);
    let born = new Float64Array(0);
    let wet = new Uint8Array(0);
    let brush = 1;
    let cursor = 0;
    let keyFocus = false;
    let painting: { id: number; x: number; y: number; t: number; dist: number; speed: number } | null = null;
    let strokeCells = 0;
    let dryAt = 0;
    let raf = 0;
    let visible = true;
    const sw = { y: 0, x: 0, s: 0 };

    const report = () => {
      let n = 0;
      for (let i = 0; i < fills.length; i++) if (fills[i]) n++;
      out.current!.textContent = `brush ${BRUSHES[brush].padEnd(5)} · cells ${String(n).padStart(3, "0")}/${fills.length} · stroke ${String(strokeCells).padStart(3, "0")} · ${(painting ? painting.speed : 0).toFixed(2)} px/ms`;
    };

    const fill = (k: number, x: number, y: number, s: number) => {
      ctx.fillStyle = C.ink;
      ctx.strokeStyle = C.ink;
      if (k === 1) {
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let d = -s; d < s; d += 4) {
          ctx.moveTo(x + d, y + s);
          ctx.lineTo(x + d + s, y);
        }
        ctx.stroke();
      } else if (k === 2) {
        const n = Math.max(2, Math.round(s / 5));
        const p = s / n;
        for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) ctx.fillRect(x + p * (a + 0.5) - 0.75, y + p * (b + 0.5) - 0.75, 1.5, 1.5);
      } else if (k === 3) {
        ctx.lineWidth = Math.max(1, s * 0.1);
        ctx.beginPath();
        ctx.arc(x + s / 2, y + s / 2, s * 0.3, 0, Math.PI * 2);
        ctx.stroke();
      } else if (k === 4) {
        ctx.fillRect(x, y, s / 2, s);
      } else if (k === 5) {
        ctx.fillRect(x, y, s, s);
      }
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const s = pitch - 1;
      const dryK = dryAt ? Math.min(1, (t - dryAt) / DRY) : painting ? 0 : 1;
      for (let i = 0; i < fills.length; i++) {
        const x = ox + (i % COLS) * pitch;
        const y = oy + Math.floor(i / COLS) * pitch;
        const k = fills[i];
        if (!k) {
          ctx.fillStyle = C.soft;
          ctx.fillRect(x + s / 2 - 1, y + s / 2 - 1, 2, 2);
          continue;
        }
        const age = Math.min(1, (t - born[i]) / GROW);
        const g = reduce ? 1 : 0.62 + 0.38 * (1 - Math.pow(1 - age, 3));
        const gs = s * g;
        const gx = x + (s - gs) / 2;
        const gy = y + (s - gs) / 2;
        ctx.save();
        ctx.beginPath();
        ctx.rect(gx, gy, gs, gs);
        ctx.clip();
        fill(k, gx, gy, gs);
        ctx.restore();
        if (wet[i] && dryK < 1) {
          ctx.globalAlpha = 1 - dryK;
          ctx.strokeStyle = C.acc;
          ctx.lineWidth = 1;
          ctx.strokeRect(gx + 0.5, gy + 0.5, gs - 1, gs - 1);
          ctx.globalAlpha = 1;
        }
      }
      if (keyFocus) {
        ctx.strokeStyle = C.acc;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(ox + (cursor % COLS) * pitch - 1.5, oy + Math.floor(cursor / COLS) * pitch - 1.5, s + 3, s + 3);
      }
      ctx.font = `9px ${mono}`;
      ctx.textBaseline = "middle";
      for (let b = 0; b < BRUSHES.length; b++) {
        const x = sw.x + b * (sw.s * 3.6);
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, sw.y + 0.5, sw.s - 1, sw.s - 1);
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, sw.y, sw.s, sw.s);
        ctx.clip();
        fill(b, x, sw.y, sw.s);
        ctx.restore();
        ctx.fillStyle = b === brush ? C.acc : C.ink3;
        ctx.fillText(BRUSHES[b], x + sw.s + 5, sw.y + sw.s / 2 + 0.5);
      }
    };

    const tick = (t: number) => {
      raf = 0;
      draw(t);
      report();
      const growing = born.some((b) => t - b < GROW);
      const drying = dryAt > 0 && t - dryAt < DRY;
      if (dryAt && !drying) {
        dryAt = 0;
        wet.fill(0);
      }
      if ((growing || drying) && visible && !reduce) raf = requestAnimationFrame(tick);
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
      const pad = w * 0.05;
      pitch = Math.floor((w - pad * 2) / COLS);
      const nextRows = Math.max(4, Math.floor((h - pad * 2 - 26) / pitch));
      ox = Math.round((w - pitch * COLS) / 2);
      oy = Math.round(pad);
      sw.s = Math.max(10, Math.min(14, pitch * 0.8));
      sw.x = ox;
      sw.y = Math.round(oy + nextRows * pitch + (h - oy - nextRows * pitch - sw.s) / 2);
      if (nextRows !== rows) {
        const f = new Uint8Array(COLS * nextRows);
        const b = new Float64Array(COLS * nextRows);
        f.set(fills.subarray(0, Math.min(fills.length, f.length)));
        fills = f;
        born = b;
        wet = new Uint8Array(f.length);
        rows = nextRows;
        cursor = Math.min(cursor, fills.length - 1);
      }
      draw(performance.now());
    };

    const paintAt = (x: number, y: number, t: number) => {
      const cx = Math.floor((x - ox) / pitch);
      const cy = Math.floor((y - oy) / pitch);
      if (cx < 0 || cy < 0 || cx >= COLS || cy >= rows) return;
      const i = cy * COLS + cx;
      wet[i] = 1;
      if (fills[i] === brush) return;
      fills[i] = brush;
      born[i] = t;
      strokeCells++;
    };

    const local = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const pickSwatch = (x: number, y: number) => {
      if (y < sw.y - 6 || y > sw.y + sw.s + 6) return -1;
      const b = Math.floor((x - sw.x) / (sw.s * 3.6));
      return b >= 0 && b < BRUSHES.length ? b : -1;
    };

    const down = (e: PointerEvent) => {
      if (painting || e.button > 0) return;
      const p = local(e);
      const b = pickSwatch(p.x, p.y);
      if (b >= 0) {
        brush = b;
        kick();
        return;
      }
      cv.setPointerCapture(e.pointerId);
      keyFocus = false;
      strokeCells = 0;
      dryAt = 0;
      wet.fill(0);
      painting = { id: e.pointerId, x: p.x, y: p.y, t: e.timeStamp, dist: 0, speed: 0 };
      paintAt(p.x, p.y, performance.now());
      kick();
    };
    const move = (e: PointerEvent) => {
      if (!painting || e.pointerId !== painting.id) return;
      const now = performance.now();
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      for (const ev of evs.length ? evs : [e]) {
        const p = local(ev);
        const d = Math.hypot(p.x - painting.x, p.y - painting.y);
        const n = Math.max(1, Math.ceil(d / (pitch / 3)));
        for (let k = 1; k <= n; k++) paintAt(painting.x + ((p.x - painting.x) * k) / n, painting.y + ((p.y - painting.y) * k) / n, now);
        const dt = Math.max(1, ev.timeStamp - painting.t);
        painting.speed = painting.speed * 0.7 + (d / dt) * 0.3;
        painting.dist += d;
        painting.x = p.x;
        painting.y = p.y;
        painting.t = ev.timeStamp;
      }
      kick();
    };
    const up = (e: PointerEvent) => {
      if (!painting || e.pointerId !== painting.id) return;
      painting = null;
      dryAt = reduce ? 0 : performance.now();
      if (reduce) wet.fill(0);
      kick();
    };

    const key = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= BRUSHES.length) brush = n - 1;
      else if (e.key.startsWith("Arrow")) {
        const dx = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        const dy = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
        const x = Math.min(COLS - 1, Math.max(0, (cursor % COLS) + dx));
        const y = Math.min(rows - 1, Math.max(0, Math.floor(cursor / COLS) + dy));
        cursor = y * COLS + x;
        if (e.shiftKey && fills[cursor] !== brush) {
          fills[cursor] = brush;
          born[cursor] = 0;
        }
      } else if (e.key === " " || e.key === "Enter") {
        fills[cursor] = brush;
        born[cursor] = 0;
      } else return;
      e.preventDefault();
      keyFocus = true;
      draw(performance.now());
      report();
    };
    const blur = () => {
      keyFocus = false;
      draw(performance.now());
    };

    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) kick();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(cv);
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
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
      cv.removeEventListener("pointercancel", up);
      cv.removeEventListener("keydown", key);
      cv.removeEventListener("blur", blur);
    };
  }, []);

  return (
    <Frame
      n={32}
      name="Fill Brush"
      hint="pick a fill · drag to paint"
      formula="cells(stroke) = ⋃ cell(p₀ + (p₁ − p₀)·k/n), n = ⌈|Δp| / (s/3)⌉"
      readout={<span ref={out}>brush hatch · cells 000/000 · stroke 000 · 0.00 px/ms</span>}
    >
      <canvas ref={ref} tabIndex={0} aria-label="Fill brush. Keys 1 to 6 pick a fill, arrows move, Space paints, Shift and arrows paint a line." />
    </Frame>
  );
}
