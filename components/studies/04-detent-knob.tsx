"use client";

import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

const COUNT = 24;
const MIN = 0;
const MAX = COUNT - 1;

const polar = (angle: number, r: number) => {
  const rad = (angle * Math.PI) / 180;
  return {
    x: +(50 + r * Math.sin(rad)).toFixed(2),
    y: +(50 - r * Math.cos(rad)).toFixed(2),
  };
};

const pad2 = (n: number) => String(n).padStart(2, "0");

export default function DetentKnob({ variant = 1 }: { variant?: number }) {
  const [value, setValue] = useState(7);
  const drag = useRef<{ y: number; value: number } | null>(null);
  const clamp = (v: number) => Math.max(MIN, Math.min(MAX, v));

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, value };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const dy = drag.current.y - e.clientY;
    setValue(clamp(drag.current.value + Math.round(dy / 7)));
  };
  const endDrag = () => {
    drag.current = null;
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step =
      e.key === "ArrowUp" || e.key === "ArrowRight"
        ? 1
        : e.key === "ArrowDown" || e.key === "ArrowLeft"
          ? -1
          : 0;
    if (step) {
      e.preventDefault();
      setValue((v) => clamp(v + step));
    }
    if (e.key === "Home") {
      e.preventDefault();
      setValue(MIN);
    }
    if (e.key === "End") {
      e.preventDefault();
      setValue(MAX);
    }
  };
  const control = {
    role: "slider" as const,
    tabIndex: 0,
    "aria-label": "Detent knob",
    "aria-valuemin": MIN,
    "aria-valuemax": MAX,
    "aria-valuenow": value,
    onPointerDown,
    onPointerMove,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    onKeyDown,
  };

  if (variant === 2) {
    const pct = (value / MAX) * 100;
    return (
      <div className={`stage s04 v2`}>
        <div className="fader" {...control}>
          <div className="fader-scale" aria-hidden="true">
            {Array.from({ length: COUNT }, (_, i) => (
              <span
                key={i}
                className={`fader-tick${i % 4 === 0 ? " is-major" : ""}${i <= value ? " is-lit" : ""}`}
              />
            ))}
          </div>
          <div className="fader-rail">
            <div className="fader-fill" style={{ height: `${pct}%` }} />
            <div
              className="fader-thumb"
              style={{ bottom: `calc(${pct}% - 8px)` }}
            >
              <i />
            </div>
          </div>
          <div className="fader-read">
            <strong>{pad2(value)}</strong>
            <span>DETENT / 24</span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 3) {
    const needle = (value / MAX) * 345;
    return (
      <div className={`stage s04 v3`}>
        <div className="vernier" {...control}>
          <svg
            className="vernier-ticks"
            viewBox="0 0 100 100"
            aria-hidden="true"
          >
            {Array.from({ length: COUNT }, (_, i) => {
              const angle = (i * 360) / COUNT;
              const major = i % 6 === 0;
              const a = polar(angle, major ? 36 : 39);
              const b = polar(angle, 44);
              const num = polar(angle, 30);
              return (
                <g key={i} className={i <= value ? "is-lit" : ""}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    className={major ? "is-major" : ""}
                  />
                  {major && (
                    <text
                      x={num.x}
                      y={num.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      {i}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          <div
            className="vernier-needle"
            style={{ transform: `rotate(${needle}deg)` }}
          />
          <div className="vernier-lcd">
            <strong>{pad2(value)}</strong>
            <span>STEP</span>
          </div>
        </div>
      </div>
    );
  }

  const turn = -135 + (value * 270) / MAX;
  return (
    <div className={`stage s04 v1`}>
      <div className="knob-dial" {...control}>
        <svg className="knob-ticks" viewBox="0 0 100 100" aria-hidden="true">
          {Array.from({ length: COUNT }, (_, i) => {
            const angle = -135 + (i * 270) / MAX;
            const major = i % 4 === 0;
            const a = polar(angle, major ? 36 : 39.5);
            const b = polar(angle, 44.5);
            return (
              <line
                key={i}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                className={`${major ? "is-major" : ""}${i <= value ? " is-lit" : ""}`}
              />
            );
          })}
        </svg>
        <div
          className="knob-arc"
          style={{ "--lit": value / MAX } as CSSProperties}
          aria-hidden="true"
        />
        <div
          className="knob-cap"
          style={{ "--turn": `${turn}deg` } as CSSProperties}
        >
          <i className="knob-notch" />
          <i className="knob-led" />
        </div>
      </div>
      <div className="knob-readout">
        <strong>{pad2(value)}</strong>
        <span>DETENT / 24</span>
      </div>
    </div>
  );
}
