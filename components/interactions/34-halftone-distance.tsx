"use client";

import { useEffect, useRef } from "react";
import Frame from "./Frame";

const MAX_PINS = 3;
const GROW = 220;

type Pin = { x: number; y: number; t0: number };

export default function HalftoneDistance() {
  const ref = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const css = getComputedStyle(cv);
    const col = (n: string) => css.getPropertyValue(n).trim();
    const C = { ink: col("--ink"), ink3: col("--ink-3"), acc: col("--accent") };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let pitch = 7;
    let pins: Pin[] = [];
    let cursor: { x: number; y: number } | null = null;
    let drag: { id: number; pin: Pin | null; x0: number; y0: number; moved: boolean; touch: boolean } | null = null;
    let keyCursor = false;
    let touchUpAt = -1e9;
    let raf = 0;
    let visible = true;
    let ink = 0;
    let dmean = 0;
    let dots = 0;

    const report = () => {
      out.current!.textContent = `d̄ ${String(Math.round(dmean)).padStart(3, "0")}px · ink ${(ink * 100).toFixed(1).padStart(4, "0")}% · pins ${pins.length}/${MAX_PINS} · dots ${dots}`;
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const D = Math.hypot(w, h) * 0.42;
      const rmax = pitch * 0.5;
      const src = pins.map((p) => ({ x: p.x, y: p.y, k: reduce ? 1 : 1 - Math.pow(1 - Math.min(1, (t - p.t0) / GROW), 3) }));
      if (cursor) src.push({ x: cursor.x, y: cursor.y, k: 1 });
      let area = 0;
      let dsum = 0;
      dots = 0;
      ctx.fillStyle = C.ink;
      ctx.beginPath();
      for (let y = pitch / 2; y < h; y += pitch) {
        for (let x = pitch / 2; x < w; x += pitch) {
          let dmin = D;
          for (const s of src) {
            const d = Math.hypot(x - s.x, y - s.y) + D * (1 - s.k);
            if (d < dmin) dmin = d;
          }
          dsum += dmin;
          dots++;
          const r = rmax * Math.pow(dmin / D, 0.8);
          if (r < 0.35) continue;
          area += Math.PI * r * r;
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, Math.PI * 2);
        }
      }
      ctx.fill();
      ink = area / (w * h);
      dmean = dots ? dsum / dots : 0;
      ctx.lineWidth = 1;
      for (const p of pins) {
        ctx.strokeStyle = drag?.pin === p ? C.acc : C.ink3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
        ctx.moveTo(p.x - 10, p.y);
        ctx.lineTo(p.x + 10, p.y);
        ctx.moveTo(p.x, p.y - 10);
        ctx.lineTo(p.x, p.y + 10);
        ctx.stroke();
      }
      if (cursor) {
        ctx.fillStyle = C.acc;
        ctx.beginPath();
        ctx.arc(cursor.x, cursor.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        if (keyCursor) {
          ctx.strokeStyle = C.acc;
          ctx.beginPath();
          ctx.arc(cursor.x, cursor.y, 8, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    };

    const tick = (t: number) => {
      raf = 0;
      draw(t);
      report();
      if (!reduce && visible && pins.some((p) => t - p.t0 < GROW)) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(tick);
    };

    const resize = () => {
      const r = cv.getBoundingClientRect();
      const dpr = devicePixelRatio || 1;
      const first = w === 0;
      w = r.width;
      h = r.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pitch = Math.max(6, Math.min(9, w / 64));
      if (first) pins = [{ x: w * 0.36, y: h * 0.44, t0: -1e9 }];
      draw(performance.now());
      report();
    };

    const local = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const pinAt = (x: number, y: number) => pins.find((p) => Math.hypot(p.x - x, p.y - y) < 14) ?? null;

    const down = (e: PointerEvent) => {
      if (drag) return;
      const p = local(e);
      cv.setPointerCapture(e.pointerId);
      keyCursor = false;
      drag = { id: e.pointerId, pin: pinAt(p.x, p.y), x0: p.x, y0: p.y, moved: false, touch: e.pointerType !== "mouse" };
      if (drag.touch && !drag.pin) cursor = p;
      kick();
    };
    const move = (e: PointerEvent) => {
      const p = local(e);
      if (drag && e.pointerId === drag.id) {
        if (Math.hypot(p.x - drag.x0, p.y - drag.y0) > (drag.touch ? 10 : 2)) drag.moved = true;
        if (drag.pin && drag.moved) {
          drag.pin.x = Math.min(w, Math.max(0, p.x));
          drag.pin.y = Math.min(h, Math.max(0, p.y));
        }
        if (!drag.pin) cursor = p;
        kick();
        return;
      }
      if (e.pointerType !== "mouse" || e.timeStamp - touchUpAt < 50) return;
      keyCursor = false;
      cursor = p;
      kick();
    };
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const p = local(e);
      if (!drag.moved) {
        if (drag.pin) pins = pins.filter((q) => q !== drag!.pin);
        else {
          if (pins.length === MAX_PINS) pins.shift();
          pins.push({ x: p.x, y: p.y, t0: performance.now() });
        }
      }
      if (drag.touch) {
        cursor = null;
        touchUpAt = e.timeStamp;
      }
      drag = null;
      kick();
    };
    const leave = (e: PointerEvent) => {
      if (drag || keyCursor || e.pointerType !== "mouse") return;
      cursor = null;
      kick();
    };
    const key = (e: KeyboardEvent) => {
      const step = e.shiftKey ? pitch * 6 : pitch * 2;
      const dx = e.key === "ArrowRight" ? step : e.key === "ArrowLeft" ? -step : 0;
      const dy = e.key === "ArrowDown" ? step : e.key === "ArrowUp" ? -step : 0;
      if (dx || dy) {
        const c = cursor ?? { x: w / 2, y: h / 2 };
        cursor = { x: Math.min(w, Math.max(0, c.x + dx)), y: Math.min(h, Math.max(0, c.y + dy)) };
      } else if (e.key === "Enter" || e.key === " ") {
        const c = cursor ?? { x: w / 2, y: h / 2 };
        if (pins.length === MAX_PINS) pins.shift();
        pins.push({ x: c.x, y: c.y, t0: -1e9 });
        cursor = c;
      } else if (e.key === "Backspace" || e.key === "Delete") {
        pins = pins.slice(0, -1);
      } else return;
      e.preventDefault();
      keyCursor = true;
      kick();
    };
    const blur = () => {
      if (!keyCursor) return;
      keyCursor = false;
      cursor = null;
      kick();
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
    cv.addEventListener("pointerleave", leave);
    cv.addEventListener("keydown", key);
    cv.addEventListener("blur", blur);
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
      n={34}
      name="Halftone Distance"
      hint="hover to clear · tap to pin · drag a pin"
      formula="rᵢ = r₀ · (min(dᵢ, D) / D)^0.8, dᵢ = min |pᵢ − source|"
      readout={<span ref={out}>d̄ 000px · ink 00.0% · pins 1/3 · dots 0</span>}
    >
      <canvas ref={ref} tabIndex={0} aria-label="Halftone distance field. Arrow keys move the probe, Enter drops a pin, Backspace removes the last pin." />
    </Frame>
  );
}
