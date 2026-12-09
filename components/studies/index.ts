import type { ComponentType } from "react";
import NodeMap from "./01-node-map";
import Datasheet from "./02-datasheet";
import GlyphAnatomy from "./03-glyph-anatomy";
import DetentKnob from "./04-detent-knob";
import DotMatrix from "./05-dot-matrix";
import ExplodedKey from "./06-exploded-key";
import DocGraph from "./07-doc-graph";
import Schematic from "./08-schematic";
import Gauge from "./09-gauge";
import AsciiIndex from "./10-ascii-index";
import ModuleField from "./11-module-field";
import IsoStack from "./12-iso-stack";
import TypeLadder from "./13-type-ladder";
import Halftone from "./14-halftone";
import Terminal from "./15-terminal";
import SerialLabel from "./16-serial-label";
import PolarIndex from "./17-polar-index";
import Registration from "./18-registration";
import ConcreteType from "./19-concrete-type";
import Monogram from "./20-monogram";

export type StudyProps = { variant?: number };

export const studyComponents: Record<string, ComponentType<StudyProps>> = {
  "01-node-map": NodeMap,
  "02-datasheet": Datasheet,
  "03-glyph-anatomy": GlyphAnatomy,
  "04-detent-knob": DetentKnob,
  "05-dot-matrix": DotMatrix,
  "06-exploded-key": ExplodedKey,
  "07-doc-graph": DocGraph,
  "08-schematic": Schematic,
  "09-gauge": Gauge,
  "10-ascii-index": AsciiIndex,
  "11-module-field": ModuleField,
  "12-iso-stack": IsoStack,
  "13-type-ladder": TypeLadder,
  "14-halftone": Halftone,
  "15-terminal": Terminal,
  "16-serial-label": SerialLabel,
  "17-polar-index": PolarIndex,
  "18-registration": Registration,
  "19-concrete-type": ConcreteType,
  "20-monogram": Monogram,
};
