import type { MouseEventHandler } from "react";
import type { Layout } from "./meta";

type Props = {
  children: string;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
  type?: "button" | "submit";
  loading?: boolean;
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  style?: Layout;
};

export function Button({ children, variant = "secondary", size = "md", type = "button", loading, disabled, onClick, style }: Props) {
  return (
    <button
      type={type}
      className="ds-button"
      data-variant={variant}
      data-size={size}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      onClick={onClick}
      style={style}
    >
      <span className="ds-button-label">{children}</span>
      {loading && <span className="ds-spinner" aria-hidden="true" />}
    </button>
  );
}
