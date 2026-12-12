import type { ComponentType } from "react";

export type Interaction = {
  n: number;
  slug: string;
  name: string;
  hint: string;
  formula: string;
  from: string;
  Component: ComponentType;
};
