import type { ReactNode } from "react";
import { Kicker } from "./Kicker";
import type { Layout } from "./meta";

type Props = {
  title?: string;
  kicker?: string;
  aside?: ReactNode;
  children: ReactNode;
  style?: Layout;
};

export function Panel({ title, kicker, aside, children, style }: Props) {
  return (
    <section className="ds-panel" style={style}>
      {(title || kicker || aside) && (
        <header className="ds-panel-head">
          <div className="ds-panel-titles">
            {kicker && <Kicker>{kicker}</Kicker>}
            {title && <h3 className="ds-panel-title">{title}</h3>}
          </div>
          {aside}
        </header>
      )}
      <div className="ds-panel-body">{children}</div>
    </section>
  );
}
