import type { Layout } from "./meta";

type Props = { children: string; tone?: "neutral" | "accent"; style?: Layout };

export function Tag({ children, tone = "neutral", style }: Props) {
  return (
    <span className="ds-tag" data-tone={tone} style={style}>
      {children}
    </span>
  );
}
