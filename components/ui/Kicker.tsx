import type { Layout } from "./meta";

type Props = { children: string; style?: Layout };

export function Kicker({ children, style }: Props) {
  return (
    <span className="ds-kicker" style={style}>
      <span className="ds-kicker-dot" aria-hidden="true" />
      {children}
    </span>
  );
}
