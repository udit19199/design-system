import type { ComponentType } from "react";
import NodeMap from "./01-node-map";
import Datasheet from "./02-datasheet";
import ComposingStick from "./03-composing-stick";
import DetentKnob from "./04-detent-knob";
import DotMatrix from "./05-dot-matrix";
import ExplodedKey from "./06-exploded-key";
import DocGraph from "./07-doc-graph";
import Schematic from "./08-schematic";
import Gauge from "./09-gauge";
import AsciiIndex from "./10-ascii-index";
import ModuleField from "./11-module-field";
import IsoStack from "./12-iso-stack";
import BaselineRuler from "./13-baseline-ruler";
import PatchBay from "./14-patch-bay";
import Changelog from "./15-changelog";
import SerialLabel from "./16-serial-label";
import PolarIndex from "./17-polar-index";
import Registration from "./18-registration";
import Colophon from "./19-colophon";
import Monogram from "./20-monogram";

export type StudyProps = { variant?: number };

export const studyComponents: Record<string, ComponentType<StudyProps>> = {
  "01-node-map": NodeMap,
  "02-datasheet": Datasheet,
  "03-composing-stick": ComposingStick,
  "04-detent-knob": DetentKnob,
  "05-dot-matrix": DotMatrix,
  "06-exploded-key": ExplodedKey,
  "07-doc-graph": DocGraph,
  "08-schematic": Schematic,
  "09-gauge": Gauge,
  "10-ascii-index": AsciiIndex,
  "11-module-field": ModuleField,
  "12-iso-stack": IsoStack,
  "13-baseline-ruler": BaselineRuler,
  "14-patch-bay": PatchBay,
  "15-changelog": Changelog,
  "16-serial-label": SerialLabel,
  "17-polar-index": PolarIndex,
  "18-registration": Registration,
  "19-colophon": Colophon,
  "20-monogram": Monogram,
};
