import DetentRing from "./01-detent-ring";
import FlywheelEncoder from "./02-flywheel-encoder";
import MagnetFader from "./03-magnet-fader";
import TactileKeycap from "./04-tactile-keycap";
import OverCentreToggle from "./05-over-centre-toggle";
import CombinationDial from "./06-combination-dial";
import JogPlatter from "./07-jog-platter";
import SteppedAttenuator from "./08-stepped-attenuator";
import SlideThrow from "./09-slide-throw";
import PressurePad from "./10-pressure-pad";
import type { Interaction } from "./types";

const from = "04 Detent Knob";

export const batchA: Interaction[] = [
  {
    n: 1,
    slug: "detent-ring",
    name: "Detent ring",
    hint: "drag around · flick to throw · arrows step",
    formula: "θ̂ = θ − 0.9·sin(2πθ/Δ)·Δ/2π",
    from,
    Component: DetentRing,
  },
  {
    n: 2,
    slug: "flywheel-encoder",
    name: "Flywheel encoder",
    hint: "spin and let go · grab to brake",
    formula: "ω̇ = −0.35·ω − 0.6·sgn ω",
    from,
    Component: FlywheelEncoder,
  },
  {
    n: 3,
    slug: "magnet-fader",
    name: "Magnet fader",
    hint: "drag the cap · it sticks at the marks",
    formula: "F = k(p − x) + Σ G·d·e^(−(d/σ)²)",
    from,
    Component: MagnetFader,
  },
  {
    n: 4,
    slug: "tactile-keycap",
    name: "Tactile keycap",
    hint: "press · drag up to feather the bump",
    formula: "m·z̈ = F − f(z) − c·ż",
    from,
    Component: TactileKeycap,
  },
  {
    n: 5,
    slug: "over-centre-toggle",
    name: "Over-centre toggle",
    hint: "push the bat past centre",
    formula: "τ = k(L₀ − ℓ)·rD·sin θ / ℓ",
    from,
    Component: OverCentreToggle,
  },
  {
    n: 6,
    slug: "combination-dial",
    name: "Combination dial",
    hint: "R to 12 ×3 · L to 40 ×3 · R to 07",
    formula: "wₖ ∈ [wₖ₋₁ − 96, wₖ₋₁ + 96]",
    from,
    Component: CombinationDial,
  },
  {
    n: 7,
    slug: "jog-platter",
    name: "Jog platter",
    hint: "scrub · fling to coast · touch to stop",
    formula: "t = θ/2π · 1.8 s",
    from,
    Component: JogPlatter,
  },
  {
    n: 8,
    slug: "stepped-attenuator",
    name: "Stepped attenuator",
    hint: "drag up or down · lean, then snap",
    formula: "out = in · 10^(−2(23 − k)/20)",
    from,
    Component: SteppedAttenuator,
  },
  {
    n: 9,
    slug: "slide-throw",
    name: "Slide throw",
    hint: "drag or flick the slider",
    formula: "x* = nearest(x + v·0.099)",
    from,
    Component: SlideThrow,
  },
  {
    n: 10,
    slug: "pressure-pad",
    name: "Pressure pad",
    hint: "press and hold · slide while down",
    formula: "ḧ = c²∇²h − kh − γḣ − p·G(r)",
    from,
    Component: PressurePad,
  },
];
