import type { CSSProperties } from "react";

export type Layout = Pick<
  CSSProperties,
  "margin" | "marginTop" | "marginRight" | "marginBottom" | "marginLeft" | "width" | "maxWidth" | "flex" | "alignSelf" | "justifySelf" | "gridColumn" | "gridRow"
>;

export type ComponentMeta = {
  component: string;
  whenNotToUse: { when: string; why: string; instead: string }[];
  limits?: {
    maxLabelChars?: number;
    maxPerView?: { prop: string; value: string; max: number };
  };
  aliases: string[];
  replaces: string[];
  example: string;
};
