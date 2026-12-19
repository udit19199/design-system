import { batchA } from "./batch-a";
import { batchB } from "./batch-b";
import { batchC } from "./batch-c";
import { batchD } from "./batch-d";
import { batchE } from "./batch-e";
import StatusMeterPiece from "./51-status-meter";
import type { Interaction } from "./types";

const extra: Interaction[] = [
  {
    n: 51,
    slug: "status-meter",
    name: "Status meter",
    hint: "click pill · hover breakdown · copy diagnostics",
    formula: "scaleX(round(r·18)/18) · 160ms/110ms cubic-bezier(0.19,1,0.22,1)",
    from: "Sandbox Status",
    Component: StatusMeterPiece,
  },
];

export const interactions = [...batchA, ...batchB, ...batchC, ...batchD, ...batchE, ...extra].sort((a, b) => a.n - b.n);
