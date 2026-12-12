import FlickNeedle from "./11-flick-needle";
import VuMeter from "./12-vu-meter";
import Altimeter from "./13-altimeter";
import Compass from "./14-compass";
import Tachometer from "./15-tachometer";
import SpiritLevel from "./16-spirit-level";
import Oscilloscope from "./17-oscilloscope";
import Seismograph from "./18-seismograph";
import Stopwatch from "./19-stopwatch";
import Vernier from "./20-vernier";
import type { Interaction } from "./types";

const from = "09 Gauge";

export const batchB: Interaction[] = [
  { n: 11, slug: "flick-needle", name: "Flick needle", hint: "grab the needle · flick it", formula: "θ″ = −k(θ − θ*) − cθ′   θ* = snap₅(θ + 0.5·θ′)", from, Component: FlickNeedle },
  { n: 12, slug: "vu-meter", name: "VU meter", hint: "move fast to drive it", formula: "VU = 20·log₁₀(|v| / v₀)   v₀ = 900 px/s   τ = 300 ms", from, Component: VuMeter },
  { n: 13, slug: "altimeter", name: "Altimeter", hint: "drag up to climb · fling", formula: "h(t) = h₀ + v₀τ(1 − e^(−t/τ))   τ = 0.5 s", from, Component: Altimeter },
  { n: 14, slug: "compass", name: "Compass", hint: "spin the card · move the magnet", formula: "θ″ = −k·sin(θ − φ) − c·θ′   ζ = 0.22", from, Component: Compass },
  { n: 15, slug: "tachometer", name: "Tachometer", hint: "hold to rev · higher is more throttle", formula: "ω′ = (ω*(thr) − ω) / τ   τ↑ 0.35 s  τ↓ 0.9 s   cut ≥ 7,200", from, Component: Tachometer },
  { n: 16, slug: "spirit-level", name: "Spirit level", hint: "drag an end to tilt", formula: "x″ = −(g/R)(x − R·sin α) − c·x′   R = 1.4 m", from, Component: SpiritLevel },
  { n: 17, slug: "oscilloscope", name: "Oscilloscope", hint: "pull the trace · let go", formula: "y = Σ bₙ sin(nπx) cos(nω₁t) e^(−γₙt)   bₙ ∝ sin(nπp) / n²", from, Component: Oscilloscope },
  { n: 18, slug: "seismograph", name: "Seismograph", hint: "drag to shake · flick for a quake", formula: "x″ = −ω₀²(x − u) − 2ζω₀(x′ − u′)   ω₀ = 2π·1.0  ζ = 0.25", from, Component: Seismograph },
  { n: 19, slug: "stopwatch", name: "Stopwatch", hint: "tap start, lap · hold stop, reset", formula: "θ = 2π·⌊5t⌋ / 300   beat 5 Hz   hold 600 ms", from, Component: Stopwatch },
  { n: 20, slug: "vernier", name: "Vernier", hint: "slide the jaw · find the line", formula: "L = M + n·(1 − 9/10) mm   v(t) = v₀·e^(−t/0.18)", from, Component: Vernier },
];
