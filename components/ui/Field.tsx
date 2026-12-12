"use client";

import { useId } from "react";
import type { Layout } from "./meta";

type Props = {
  label: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  type?: "text" | "email" | "url" | "search" | "password";
  placeholder?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  style?: Layout;
};

export function Field({ label, value, defaultValue, onChange, type = "text", placeholder, hint, error, disabled, style }: Props) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className="ds-field" style={style}>
      <label className="ds-field-label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="ds-input"
        type={type}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange && ((e) => onChange(e.target.value))}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${id}-note` : undefined}
      />
      {note && (
        <p id={`${id}-note`} className="ds-field-note" data-error={error ? "" : undefined}>
          {error && <span className="ds-field-mark" aria-hidden="true">!</span>}
          {note}
        </p>
      )}
    </div>
  );
}
