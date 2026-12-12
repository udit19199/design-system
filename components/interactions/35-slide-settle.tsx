"use client";

import { useEffect, useRef } from "react";
import Frame from "./Frame";

const N = 4;
const FILLS = [6, 1, 0, 2, 3, 0, 4, 6, 0, 5, 7, 1, 2, 0, 6];

type Tile = { off: number; v: number; ax: number; ay: number; k: number; z: number };

const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const rubber = (over: number, dim: number) => (1 - 1 / ((over * 0.55) / dim + 1)) * dim;
const capped = (d: number, limit = 20) => d / (1.5 + Math.abs(d) / limit);

const shuffle = (seed: number) => {
  const rnd = seeded(seed);
  const b = Array.from({ length: N * N }, (_, i) => (i < N * N - 1 ? i : -1));
  let gap = N * N - 1;
  let prev = -1;
  for (let m = 0; m < 90; m++) {
    const gx = gap % N;
    const gy = Math.floor(gap / N);
    const opts = [gap - 1, gap + 1, gap - N, gap + N].filter((p, k) => p !== prev && p >= 0 && p < N * N && (k > 1 || Math.floor(p / N) === gy) && (k < 2 || p % N === gx));
    const p = opts[Math.floor(rnd() * opts.length)];
    b[gap] = b[p];
    b[p] = -1;
    prev = gap;
    gap = p;
  }
  return b;
};

export default function SlideSettle() {
  const ref = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const css = getComputedStyle(cv);
    const col = (n: string) => css.getPropertyValue(n).trim();
    const C = { ink: col("--ink"), ink3: col("--ink-3"), line: col("--line"), soft: col("--line-soft"), acc: col("--accent"), paper: col("--paper") };
    const mono = col("--plex");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let seed = 7;
    let board = shuffle(seed);
    const tiles: Tile[] = FILLS.map(() => ({ off: 0, v: 0, ax: 0, ay: 0, k: 600, z: 1 }));
    let w = 0;
    let h = 0;
    let ox = 0;
    let oy = 0;
    let pitch = 0;
    let moves = 0;
    let lastV = 0;
    let drag: {
      id: number;
      chain: number[];
      dir: number;
      ax: number;
      ay: number;
      x0: number;
      y0: number;
      o0: number;
      o: number;
      shown: number;
      moved: boolean;
      touch: boolean;
      samples: { t: number; o: number }[];
    } | null = null;
    let raf = 0;
    let last = 0;
    let visible = true;

    const home = () => board.reduce((n, id, p) => n + (id === p ? 1 : 0), 0);
    const report = () => {
      const d = drag ? drag.shown : 0;
      out.current!.textContent = `moves ${String(moves).padStart(3, "0")} · home ${String(home()).padStart(2, "0")}/15 · v ${lastV.toFixed(2)} px/ms · Δ ${String(Math.round(d)).padStart(3, "0")}px`;
    };

    const fill = (k: number, x: number, y: number, s: number) => {
      ctx.fillStyle = k === 7 ? C.acc : C.ink;
      ctx.strokeStyle = C.ink;
      if (k === 1) {
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let d = -s; d < s; d += 5) {
          ctx.moveTo(x + d, y + s);
          ctx.lineTo(x + d + s, y);
        }
        ctx.stroke();
      } else if (k === 2) {
        for (let py = y + 4; py < y + s - 2; py += 5) for (let px = x + 4; px < x + s - 2; px += 5) ctx.fillRect(px - 0.75, py - 0.75, 1.5, 1.5);
      } else if (k === 3) {
        ctx.lineWidth = Math.max(1, s * 0.07);
        ctx.beginPath();
        ctx.arc(x + s / 2, y + s / 2, s * 0.3, 0, Math.PI * 2);
        ctx.stroke();
      } else if (k === 4) {
        ctx.lineWidth = Math.max(1, s * 0.07);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + s, y + s);
        ctx.moveTo(x + s, y);
        ctx.lineTo(x, y + s);
        ctx.stroke();
      } else if (k === 5) ctx.fillRect(x, y, s / 2, s);
      else if (k === 6 || k === 7) ctx.fillRect(x, y, s, s);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const s = pitch - 4;
      const gap = board.indexOf(-1);
      ctx.fillStyle = C.soft;
      const gx = ox + (gap % N) * pitch + 2;
      const gy = oy + Math.floor(gap / N) * pitch + 2;
      for (let y = gy + 3; y < gy + s; y += 6) for (let x = gx + 3; x < gx + s; x += 6) ctx.fillRect(x - 1, y - 1, 2, 2);
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 1;
      ctx.strokeRect(ox - 0.5, oy - 0.5, pitch * N + 1, pitch * N + 1);
      ctx.font = `${Math.max(8, Math.min(10, s * 0.1))}px ${mono}`;
      ctx.textBaseline = "alphabetic";
      const live = new Set(drag ? drag.chain.map((p) => board[p]) : []);
      for (let p = 0; p < N * N; p++) {
        const id = board[p];
        if (id < 0) continue;
        const t = tiles[id];
        const x = ox + (p % N) * pitch + 2 + t.ax * t.off;
        const y = oy + Math.floor(p / N) * pitch + 2 + t.ay * t.off;
        ctx.fillStyle = C.paper;
        ctx.fillRect(x, y, s, s);
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, s, s);
        ctx.clip();
        fill(FILLS[id], x, y, s);
        ctx.restore();
        const solid = FILLS[id] >= 6;
        ctx.strokeStyle = live.has(id) ? C.acc : solid ? (FILLS[id] === 7 ? C.acc : C.ink) : C.line;
        ctx.lineWidth = live.has(id) ? 1.5 : 1;
        ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
        ctx.fillStyle = solid ? C.paper : id === p ? C.ink : C.ink3;
        ctx.fillText(String.fromCharCode(65 + Math.floor(id / N)) + ((id % N) + 1), x + 5, y + s - 5);
      }
    };

    const step = (t: number) => {
      const dt = Math.min(0.032, (t - (last || t)) / 1000);
      last = t;
      let moving = false;
      const held = new Set(drag ? drag.chain.map((p) => board[p]) : []);
      tiles.forEach((tile, id) => {
        if (held.has(id)) return;
        if (reduce) {
          tile.off = 0;
          tile.v = 0;
          return;
        }
        tile.v += (-tile.k * tile.off - 2 * tile.z * Math.sqrt(tile.k) * tile.v) * dt;
        tile.off += tile.v * dt;
        if (Math.abs(tile.off) > 0.05 || Math.abs(tile.v) > 1) moving = true;
        else {
          tile.off = 0;
          tile.v = 0;
        }
      });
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
      const size = Math.floor(Math.min(w, h) * 0.86);
      pitch = size / N;
      ox = Math.round((w - size) / 2);
      oy = Math.round((h - size) / 2);
      draw();
    };

    const commit = (chain: number[], dir: number) => {
      for (const p of [...chain].reverse()) {
        board[p + dir] = board[p];
        board[p] = -1;
      }
      moves++;
    };

    const local = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const down = (e: PointerEvent) => {
      if (drag || e.button > 0) return;
      const q = local(e);
      const cx = Math.floor((q.x - ox) / pitch);
      const cy = Math.floor((q.y - oy) / pitch);
      if (cx < 0 || cy < 0 || cx >= N || cy >= N) return;
      const p = cy * N + cx;
      const gap = board.indexOf(-1);
      const gx = gap % N;
      const gy = Math.floor(gap / N);
      let ax = 0;
      let ay = 0;
      if (cy === gy && cx !== gx) ax = Math.sign(gx - cx);
      else if (cx === gx && cy !== gy) ay = Math.sign(gy - cy);
      else return;
      const dir = ax + ay * N;
      const chain: number[] = [];
      for (let c = p; c !== gap; c += dir) chain.push(c);
      const lead = tiles[board[p]];
      const o0 = lead.ax === ax && lead.ay === ay ? lead.off : 0;
      for (const c of chain) {
        const t = tiles[board[c]];
        t.ax = ax;
        t.ay = ay;
        t.off = o0;
        t.v = 0;
      }
      cv.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, chain, dir, ax, ay, x0: q.x, y0: q.y, o0, o: o0, shown: o0, moved: false, touch: e.pointerType !== "mouse", samples: [{ t: e.timeStamp, o: o0 }] };
      kick();
    };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const q = local(e);
      const delta = (q.x - drag.x0) * drag.ax + (q.y - drag.y0) * drag.ay;
      if (Math.abs(delta) > (drag.touch ? 10 : 2)) drag.moved = true;
      if (!drag.moved) return;
      const s = pitch;
      drag.o = drag.o0 + delta;
      drag.shown = drag.o > s ? s + rubber(drag.o - s, s) : drag.o < 0 ? capped(drag.o) : drag.o;
      drag.samples.push({ t: e.timeStamp, o: drag.o });
      while (drag.samples.length > 2 && e.timeStamp - drag.samples[0].t > 100) drag.samples.shift();
      for (const c of drag.chain) tiles[board[c]].off = drag.shown;
      kick();
    };
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      const s = pitch;
      const first = d.samples[0];
      const lastS = d.samples[d.samples.length - 1];
      const still = e.timeStamp - lastS.t > 90;
      const v = still || lastS.t === first.t ? 0 : (lastS.o - first.o) / (lastS.t - first.t);
      lastV = v;
      const tap = !d.moved && e.type === "pointerup";
      const go = tap || (d.shown > s / 2 && v > -0.3) || v > 0.5;
      const ids = d.chain.map((p) => board[p]);
      if (go) {
        commit(d.chain, d.dir);
        for (const id of ids) {
          const t = tiles[id];
          t.off = d.shown - s;
          t.v = v * 1000;
          t.k = 420;
          t.z = tap ? 1 : 0.84;
        }
      } else {
        for (const id of ids) {
          const t = tiles[id];
          t.off = d.shown;
          t.v = v * 1000;
          t.k = 640;
          t.z = 1;
        }
      }
      kick();
    };
    const key = (e: KeyboardEvent) => {
      const gap = board.indexOf(-1);
      const gx = gap % N;
      const gy = Math.floor(gap / N);
      let from = -1;
      if (e.key === "ArrowLeft" && gx < N - 1) from = gap + 1;
      else if (e.key === "ArrowRight" && gx > 0) from = gap - 1;
      else if (e.key === "ArrowUp" && gy < N - 1) from = gap + N;
      else if (e.key === "ArrowDown" && gy > 0) from = gap - N;
      else if (e.key === "r" || e.key === "R") {
        seed++;
        board = shuffle(seed);
        moves = 0;
        tiles.forEach((t) => {
          t.off = 0;
          t.v = 0;
        });
      } else if (!e.key.startsWith("Arrow")) return;
      e.preventDefault();
      if (from >= 0) {
        tiles[board[from]].off = 0;
        commit([from], gap - from);
      }
      draw();
      report();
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
    cv.addEventListener("keydown", key);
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
    };
  }, []);

  return (
    <Frame
      n={35}
      name="Slide Settle"
      hint="drag a row into the gap · flick to throw"
      formula="commit ⇔ Δ > s/2 ∨ v > 0.5 px/ms · settle k 420, ζ 0.84"
      readout={<span ref={out}>moves 000 · home 00/15 · v 0.00 px/ms · Δ 000px</span>}
    >
      <canvas ref={ref} tabIndex={0} aria-label="Sliding tile puzzle. Arrow keys slide a tile into the gap, R reshuffles." />
    </Frame>
  );
}
