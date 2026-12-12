import { batchA } from "./batch-a";
import { batchB } from "./batch-b";
import { batchC } from "./batch-c";
import { batchD } from "./batch-d";
import { batchE } from "./batch-e";

export const interactions = [...batchA, ...batchB, ...batchC, ...batchD, ...batchE].sort((a, b) => a.n - b.n);
