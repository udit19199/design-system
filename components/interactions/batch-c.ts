import PluckedBox from "./21-plucked-box";
import PullBars from "./22-pull-bars";
import LeaderReflow from "./23-leader-reflow";
import DensityField from "./24-density-field";
import Typewriter from "./25-typewriter";
import NestedRadii from "./26-nested-radii";
import LogTail from "./27-log-tail";
import BoxTree from "./28-box-tree";
import DrawSparkline from "./29-draw-sparkline";
import CharRipple from "./30-char-ripple";
import type { Interaction } from "./types";

const from = "10 ASCII Index";

export const batchC: Interaction[] = [
  { n: 21, slug: "plucked-box", name: "Plucked box", hint: "pull an edge · let go", formula: "y(s,t) = A·e^(−ζωt)·cos ωt · tri(s,u) → sin πs", from, Component: PluckedBox },
  { n: 22, slug: "pull-bars", name: "Pull bars", hint: "drag a bar · sweep across", formula: "h = ⌊v·8H⌋ / 8 rows · ▁▂▃▄▅▆▇█ · past 1: rubber 0.55", from, Component: PullBars },
  { n: 23, slug: "leader-reflow", name: "Leader reflow", hint: "drag sideways to resize the column", formula: "dots = W − |name| − |pp| − 2 · n = ⌊(C+g)/(W+g)⌋", from, Component: LeaderReflow },
  { n: 24, slug: "density-field", name: "Density field", hint: "move to heat · hold to burn in", formula: "ρ = ρ₀ + Σ e^(−d²/2σ²) → \" .:-=+*#%@\"", from, Component: DensityField },
  { n: 25, slug: "typewriter", name: "Typewriter", hint: "type · hold to repeat · fling the paper right", formula: "x_paper = x_head − col·cw · return: spring 340ms, bounce 0.15", from, Component: Typewriter },
  { n: 26, slug: "nested-radii", name: "Nested radii", hint: "drag the rim for R · the inside for inset", formula: "r_inner = max(0, R_outer − inset) · outline where |sdf| < ½ cell", from, Component: NestedRadii },
  { n: 27, slug: "log-tail", name: "Log tail", hint: "drag to scrub · fling · pull to the end to follow", formula: "s ← s + v·dt, v ← v·e^(−3.5dt) · row = round(s)", from, Component: LogTail },
  { n: 28, slug: "box-tree", name: "Box tree", hint: "click a folder · arrows jump without motion", formula: "├─ └─ │ · y_i → i, spring 260ms, children clip under parent", from, Component: BoxTree },
  { n: 29, slug: "draw-sparkline", name: "Draw sparkline", hint: "draw across · fast strokes fill the gaps", formula: "▁▂▃▄▅▆▇█[⌊v·8H⌋ mod 8] · v_i = lerp(v_a, v_b, (i−a)/(b−a))", from, Component: DrawSparkline },
  { n: 30, slug: "char-ripple", name: "Char ripple", hint: "tap to drop · drag to wake", formula: "ü = c²∇²u − γu̇ · c 240px/s · γ 1.1", from, Component: CharRipple },
];
