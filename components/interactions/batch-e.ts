import type { Interaction } from "./types";
import ExplodedStack from "./41-exploded-stack";
import PlateReorder from "./42-plate-reorder";
import IsoDrawer from "./43-iso-drawer";
import KeycapLayers from "./44-keycap-layers";
import Extrude from "./45-extrude";
import PlateDeck from "./46-plate-deck";
import PlanToIso from "./47-plan-to-iso";
import Compress from "./48-compress";
import StairDrop from "./49-stair-drop";
import ColumnField from "./50-column-field";

const from = "12 Iso Stack";

export const batchE: Interaction[] = [
  { n: 41, slug: "exploded-stack", name: "Exploded stack", hint: "pull up to explode · fling to commit", formula: "zᵢ = z_top·i/(n−1) · spring(ζ 0.8, r 0.10 + 0.055·(n−1−i)^1.2)", from, Component: ExplodedStack },
  { n: 42, slug: "plate-reorder", name: "Plate reorder", hint: "grab a plate · drag it through the stack", formula: "slot = round(z / 36) · others spring(ζ 1, r 0.26) · drop spring(ζ 0.8, v₀)", from, Component: PlateReorder },
  { n: 43, slug: "iso-drawer", name: "Iso drawer", hint: "drag the drawer out · pull past the stop", formula: "x' = x̂ + 0.55·d·D/(D + 0.55·d) past the stop · snap by x + v·0.99/(1−0.99)", from, Component: IsoDrawer },
  { n: 44, slug: "keycap-layers", name: "Keycap layers", hint: "scrub sideways to peel · flick to skip layers", formula: "gapⱼ = 22·clamp(s − (6 − j), 0, 1) · s → round(s + v·0.99/0.01)", from, Component: KeycapLayers },
  { n: 45, slug: "extrude", name: "Extrude", hint: "drag up to extrude · flick to throw it", formula: "V = A·h · h → 8·round((h + v·0.99/0.01) / 8)", from, Component: Extrude },
  { n: 46, slug: "plate-deck", name: "Plate deck", hint: "drag along the rail · fling to spin through", formula: "p* = round(p + v·0.998/(1−0.998)/1000) · lift = 26·smoothstep(1−|i−p|)", from, Component: PlateDeck },
  { n: 47, slug: "plan-to-iso", name: "Plan to iso", hint: "tap to lift into iso · drag sideways to scrub", formula: "θ = 45°·m · ky = 1 − m/2 · t = T·smoothstep((m − 0.15)/0.85)", from, Component: PlanToIso },
  { n: 48, slug: "compress", name: "Compress", hint: "press and hold · let go", formula: "F = 93.75·t · xᵢ = F/kᵢ · release spring(ζ 0.42, r 0.2·√(k₁/kᵢ))", from, Component: Compress },
  { n: 49, slug: "stair-drop", name: "Stair drop", hint: "grab the dot · throw it down the stairs", formula: "z̈ = −1400 · on impact v_z ← −0.42·v_z · rolling v_x ← v_x·e^(−1.1t)", from, Component: StairDrop },
  { n: 50, slug: "column-field", name: "Column field", hint: "hold to raise · drag to paint · double-tap to flatten", formula: "ḣ = 90·e^(−d²/2σ²), σ 16 · column spring(ζ 0.5, r 0.3) · flatten delay ∝ √d", from, Component: ColumnField },
];
