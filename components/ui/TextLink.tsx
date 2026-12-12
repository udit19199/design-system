import type { Layout } from "./meta";

type Props = { href: string; children: string; style?: Layout };

export function TextLink({ href, children, style }: Props) {
  const external = /^https?:/.test(href);
  return (
    <a className="ds-link" href={href} style={style} {...(external && { target: "_blank", rel: "noreferrer" })}>
      {children}
      {external && <span aria-hidden="true"> ↗</span>}
    </a>
  );
}
