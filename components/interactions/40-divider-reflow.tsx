"use client";

import { useEffect, useRef } from "react";
import Frame from "./Frame";

const TX = 12;
const TY = 9;
const FILLS = [6, 1, 0, 3, 2, 0, 4, 1, 0, 5, 6, 2];

type Line = { axis: "x" | "y"; k: number; v: number; vel: number; target: number };

const rubber = (over: number, dim: number) => (1 - 1 / ((over * 0.55) / dim + 1)) * dim;

export default function DividerReflow() {
  const ref = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const css = getComputedStyle(cv);
    const col = (n: string) => css.getPropertyValue(n).trim();
    const C = { ink: col("--ink"), ink3: col("--ink-3"), line: col("--line"), soft: col("--line-soft"), acc: col("--accent"), paper: col("--paper") };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const mk = (axis: "x" | "y", pos: number[]) => pos.map((p, k): Line => ({ axis, k, v: p, vel: 0, target: p }));
    const xs = mk("x", [3, 5, 9]);
    const ys = mk("y", [2, 5]);
    const all = [...xs, ...ys];
    let w = 0;
    let h = 0;
    let gx = 0;
    let gy = 0;
    let ux = 0;
    let uy = 0;
    let sel = 0;
    let keyFocus = false;
    let hover: Line | null = null;
    let drag: { id: number; line: Line; start: number[]; p0: number; c0: number; samples: { t: number; v: number }[]; dpx: number } | null = null;
    let lastV = 0;
    let raf = 0;
    let last = 0;
    let visible = true;

    const set = (a: "x" | "y") => (a === "x" ? xs : ys);
    const total = (a: "x" | "y") => (a === "x" ? TX : TY);
    const spans = (lines: Line[], T: number, key: "v" | "target") => {
      const p = [0, ...lines.map((l) => l[key]), T];
      return p.slice(1).map((q, i) => q - p[i]);
    };
    const report = () => {
      const f = (s: number[]) => s.map((n) => (drag ? n.toFixed(1) : String(Math.round(n)))).join("·");
      const d = drag ? drag.dpx : 0;
      out.current!.textContent = `cols ${f(spans(xs, TX, "v"))} u · rows ${f(spans(ys, TY, "v"))} u · Δ ${d >= 0 ? "+" : "−"}${String(Math.abs(Math.round(d))).padStart(3, "0")}px · v ${lastV.toFixed(2)} px/ms`;
    };

    const chain = (lines: Line[], j: number, p: number, start: number[], T: number) => {
      const m = lines.length;
      const lo = j + 1;
      const hi = T - (m - j);
      const clamped = Math.min(hi, Math.max(lo, p));
      lines[j].v = p > hi ? hi + rubber(p - hi, 1) : p < lo ? lo - rubber(lo - p, 1) : p;
      for (let k = j + 1; k < m; k++) lines[k].v = Math.max(start[k], (k === j + 1 ? clamped : lines[k - 1].v) + 1);
      for (let k = j - 1; k >= 0; k--) lines[k].v = Math.min(start[k], (k === j - 1 ? clamped : lines[k + 1].v) - 1);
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
        for (let py = y + 4; py < y + ch - 2; py += 5) for (let px = x + 4; px < x + cw - 2; px += 5) ctx.fillRect(px - 0.75, py - 0.75, 1.5, 1.5);
      } else if (k === 3) {
        ctx.lineWidth = Math.max(1, m * 0.07);
        ctx.beginPath();
        ctx.arc(x + cw / 2, y + ch / 2, m * 0.3, 0, Math.PI * 2);
        ctx.stroke();
      } else if (k === 4) {
        ctx.lineWidth = Math.max(1, m * 0.07);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + cw, y + ch);
        ctx.moveTo(x + cw, y);
        ctx.lineTo(x, y + ch);
        ctx.stroke();
      } else if (k === 5) ctx.fillRect(x, y, cw / 2, ch);
      else if (k === 6) ctx.fillRect(x, y, cw, ch);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = C.soft;
      for (let i = 0; i <= TX; i++) for (let j = 0; j <= TY; j++) ctx.fillRect(gx + i * ux - 1, gy + j * uy - 1, 2, 2);
      const bx = [0, ...xs.map((l) => l.v), TX];
      const by = [0, ...ys.map((l) => l.v), TY];
      const gap = 3;
      for (let r = 0; r < by.length - 1; r++)
        for (let c = 0; c < bx.length - 1; c++) {
          const x = gx + bx[c] * ux + gap / 2;
          const y = gy + by[r] * uy + gap / 2;
          const cw = Math.max(1, (bx[c + 1] - bx[c]) * ux - gap);
          const ch = Math.max(1, (by[r + 1] - by[r]) * uy - gap);
          const k = FILLS[(r * 4 + c) % FILLS.length];
          ctx.fillStyle = C.paper;
          ctx.fillRect(x, y, cw, ch);
          ctx.save();
          ctx.beginPath();
          ctx.rect(x, y, cw, ch);
          ctx.clip();
          fill(k, x, y, cw, ch);
          ctx.restore();
          ctx.strokeStyle = k === 6 ? C.ink : C.line;
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, cw - 1, ch - 1);
        }
      const live = drag?.line ?? (keyFocus ? all[sel] : hover);
      if (live) {
        ctx.fillStyle = C.acc;
        if (live.axis === "x") {
          const x = gx + live.v * ux;
          ctx.fillRect(x - 1, gy - 6, 2, TY * uy + 12);
          ctx.fillRect(x - 3, gy + (TY * uy) / 2 - 12, 6, 24);
        } else {
          const y = gy + live.v * uy;
          ctx.fillRect(gx - 6, y - 1, TX * ux + 12, 2);
          ctx.fillRect(gx + (TX * ux) / 2 - 12, y - 3, 24, 6);
        }
      }
    };

    const step = (t: number) => {
      const dt = Math.min(0.032, (t - (last || t)) / 1000);
      last = t;
      let moving = false;
      for (const l of all) {
        if (drag) break;
        if (reduce) {
          l.v = l.target;
          l.vel = 0;
          continue;
        }
        const k = 380;
        l.vel += (k * (l.target - l.v) - 2 * 0.85 * Math.sqrt(k) * l.vel) * dt;
        l.v += l.vel * dt;
        if (Math.abs(l.target - l.v) > 0.002 || Math.abs(l.vel) > 0.01) moving = true;
        else {
          l.v = l.target;
          l.vel = 0;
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
      gx = Math.round(w * 0.06);
      gy = Math.round(h * 0.07);
      ux = (w - gx * 2) / TX;
      uy = (h - gy * 2) / TY;
      draw();
    };

    const local = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const pick = (x: number, y: number, touch: boolean) => {
      const zone = touch ? 16 : 9;
      let best: Line | null = null;
      let bd = zone;
      for (const l of all) {
        const d = l.axis === "x" ? Math.abs(gx + l.v * ux - x) : Math.abs(gy + l.v * uy - y);
        const inside = l.axis === "x" ? y > gy - zone && y < gy + TY * uy + zone : x > gx - zone && x < gx + TX * ux + zone;
        if (inside && d < bd) {
          bd = d;
          best = l;
        }
      }
      return best;
    };

    const down = (e: PointerEvent) => {
      if (drag || e.button > 0) return;
      const p = local(e);
      const line = pick(p.x, p.y, e.pointerType !== "mouse");
      if (!line) return;
      cv.setPointerCapture(e.pointerId);
      keyFocus = false;
      sel = all.indexOf(line);
      const lines = set(line.axis);
      for (const l of lines) {
        l.vel = 0;
        l.target = l.v;
      }
      const c0 = line.axis === "x" ? p.x : p.y;
      drag = { id: e.pointerId, line, start: lines.map((l) => l.v), p0: line.v, c0, samples: [{ t: e.timeStamp, v: line.v }], dpx: 0 };
      kick();
    };
    const move = (e: PointerEvent) => {
      const p = local(e);
      if (!drag) {
        if (e.pointerType !== "mouse") return;
        const l = pick(p.x, p.y, false);
        if (l !== hover) {
          hover = l;
          cv.style.cursor = l ? (l.axis === "x" ? "col-resize" : "row-resize") : "";
          kick();
        }
        return;
      }
      if (e.pointerId !== drag.id) return;
      const { line } = drag;
      const c = line.axis === "x" ? p.x : p.y;
      drag.dpx = c - drag.c0;
      const raw = drag.p0 + drag.dpx / (line.axis === "x" ? ux : uy);
      chain(set(line.axis), line.k, raw, drag.start, total(line.axis));
      drag.samples.push({ t: e.timeStamp, v: raw });
      while (drag.samples.length > 2 && e.timeStamp - drag.samples[0].t > 80) drag.samples.shift();
      kick();
    };
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { line, samples } = drag;
      const a = samples[0];
      const b = samples[samples.length - 1];
      const still = e.timeStamp - b.t > 90;
      const vu = !still && b.t > a.t ? ((b.v - a.v) / (b.t - a.t)) * 1000 : 0;
      const unit = line.axis === "x" ? ux : uy;
      lastV = Math.abs(vu * unit) / 1000;
      const lines = set(line.axis);
      const T = total(line.axis);
      const m = lines.length;
      const projected = Math.round(Math.min(T - (m - line.k), Math.max(line.k + 1, line.v + vu * 0.1)));
      const rounded = lines.map((l) => Math.round(Math.min(T - (m - l.k), Math.max(l.k + 1, l.v))));
      rounded[line.k] = projected;
      for (let k = line.k + 1; k < m; k++) rounded[k] = Math.max(rounded[k], rounded[k - 1] + 1);
      for (let k = line.k - 1; k >= 0; k--) rounded[k] = Math.min(rounded[k], rounded[k + 1] - 1);
      lines.forEach((l, k) => {
        l.target = rounded[k];
        l.vel = l === line ? vu : 0;
      });
      drag = null;
      kick();
    };
    const leave = () => {
      if (drag || !hover) return;
      hover = null;
      cv.style.cursor = "";
      kick();
    };
    const key = (e: KeyboardEvent) => {
      const l = all[sel];
      let d = 0;
      if (e.key === " " || e.key === "Enter") sel = (sel + (e.shiftKey ? all.length - 1 : 1)) % all.length;
      else if (l.axis === "x" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) d = e.key === "ArrowLeft" ? -1 : 1;
      else if (l.axis === "y" && (e.key === "ArrowUp" || e.key === "ArrowDown")) d = e.key === "ArrowUp" ? -1 : 1;
      else if (!e.key.startsWith("Arrow")) return;
      e.preventDefault();
      if (d) {
        const lines = set(l.axis);
        const T = total(l.axis);
        const start = lines.map((q) => q.target);
        chain(lines, l.k, Math.min(T - (lines.length - l.k), Math.max(l.k + 1, l.target + d)), start, T);
        for (const q of lines) {
          q.target = q.v;
          q.vel = 0;
        }
      }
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
    cv.addEventListener("pointercancel", up);
    cv.addEventListener("pointerleave", leave);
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
      cv.removeEventListener("pointerleave", leave);
      cv.removeEventListener("keydown", key);
      cv.removeEventListener("blur", blur);
    };
  }, []);

  return (
    <Frame
      n={40}
      name="Divider Reflow"
      hint="drag a divider · it pushes the rest"
      formula="dₖ₊₁ = max(dₖ₊₁⁰, dₖ + 1u) · release → round(d + v·0.1s), ζ 0.85"
      readout={<span ref={out}>cols 3·2·4·3 u · rows 2·3·4 u · Δ +000px · v 0.00 px/ms</span>}
    >
      <canvas ref={ref} tabIndex={0} aria-label="Reflowing grid. Space picks a divider, arrow keys move it one unit and push its neighbours." />
    </Frame>
  );
}
