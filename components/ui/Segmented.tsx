"use client";

import { useRef, type CSSProperties, type KeyboardEvent } from "react";
import type { Layout } from "./meta";

type Props<T extends string> = {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  size?: "sm" | "md";
  style?: Layout;
};

export function Segmented<T extends string>({ label, options, value, onChange, size = "md", style }: Props<T>) {
  const ref = useRef<HTMLDivElement>(null);
  const index = Math.max(0, options.findIndex((o) => o.value === value));

  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (index + step + options.length) % options.length;
    onChange(options[next].value);
    ref.current?.querySelectorAll<HTMLButtonElement>("[role=radio]")[next]?.focus();
  };

  return (
    <div
      ref={ref}
      className="ds-segmented"
      role="radiogroup"
      aria-label={label}
      data-size={size}
      onKeyDown={onKey}
      style={{ ...style, "--count": options.length, "--index": index } as CSSProperties}
    >
      <span className="ds-segmented-indicator" aria-hidden="true" />
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          tabIndex={o.value === value ? 0 : -1}
          className="ds-segment"
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
