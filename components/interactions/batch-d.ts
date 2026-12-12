import type { Interaction } from "./types";
import DetentFill from "./31-detent-fill";
import FillBrush from "./32-fill-brush";
import MagnetGrid from "./33-magnet-grid";
import HalftoneDistance from "./34-halftone-distance";
import SlideSettle from "./35-slide-settle";
import SeedLife from "./36-seed-life";
import DotFabric from "./37-dot-fabric";
import ModularU from "./38-modular-u";
import CombField from "./39-comb-field";
import DividerReflow from "./40-divider-reflow";

const from = "11 Module Field";

export const batchD: Interaction[] = [
  { n: 31, slug: "detent-fill", name: "Detent Fill", hint: "press to cycle · hold to move the accent", formula: "fill′ = (fill + 1) mod 7 · hold ≥ 500 ms → accent", from, Component: DetentFill },
  { n: 32, slug: "fill-brush", name: "Fill Brush", hint: "pick a fill · drag to paint", formula: "cells(stroke) = ⋃ cell(p₀ + (p₁ − p₀)·k/n), n = ⌈|Δp| / (s/3)⌉", from, Component: FillBrush },
  { n: 33, slug: "magnet-grid", name: "Magnet Grid", hint: "hover to attract · press to pull harder", formula: "pᵢ = rᵢ + (m − rᵢ) · a · (1 − d/R)² · spring k 260, ζ 0.75", from, Component: MagnetGrid },
  { n: 34, slug: "halftone-distance", name: "Halftone Distance", hint: "hover to clear · tap to pin · drag a pin", formula: "rᵢ = r₀ · (min(dᵢ, D) / D)^0.8, dᵢ = min |pᵢ − source|", from, Component: HalftoneDistance },
  { n: 35, slug: "slide-settle", name: "Slide Settle", hint: "drag a row into the gap · flick to throw", formula: "commit ⇔ Δ > s/2 ∨ v > 0.5 px/ms · settle k 420, ζ 0.84", from, Component: SlideSettle },
  { n: 36, slug: "seed-life", name: "Seed Life", hint: "draw to seed · it waits while you draw", formula: "B3/S23 · alive′ = n = 3 ∨ (alive ∧ n = 2) · stop when state repeats within 30", from, Component: SeedLife },
  { n: 37, slug: "dot-fabric", name: "Dot Fabric", hint: "grab the weave · pull and fling", formula: "F = k(|Δ| − s)·Δ̂ + k₀(r − p) − c·v · r_dot ∝ 1/√area", from, Component: DotFabric },
  { n: 38, slug: "modular-u", name: "Modular U", hint: "drag ↕ weight · drag ↔ round · let go to click in", formula: "U = R(0,7,9,r) − R(w,7−w,9−w,r−w) · detent 0.5u, ζ 0.82", from, Component: ModularU },
  { n: 39, slug: "comb-field", name: "Comb Field", hint: "drag to comb · double-tap to brush flat", formula: "θᵢ ← θᵢ + w(d)·∠(φ, θᵢ) mod π, w = a(1 − d/R)² · C = |⟨e^{2iθ}⟩|", from, Component: CombField },
  { n: 40, slug: "divider-reflow", name: "Divider Reflow", hint: "drag a divider · it pushes the rest", formula: "dₖ₊₁ = max(dₖ₊₁⁰, dₖ + 1u) · release → round(d + v·0.1s), ζ 0.85", from, Component: DividerReflow },
];
