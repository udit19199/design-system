"use client";

import type { Layout } from "./meta";

type Props = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  description?: string;
  disabled?: boolean;
  style?: Layout;
};

export function Switch({ label, checked, onChange, description, disabled, style }: Props) {
  return (
    <label className="ds-switch-row" style={style} data-disabled={disabled ? "" : undefined}>
      <span className="ds-switch-text">
        <span className="ds-switch-label">{label}</span>
        {description && <span className="ds-switch-desc">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        className="ds-switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
      >
        <span className="ds-switch-thumb" />
      </button>
    </label>
  );
}
