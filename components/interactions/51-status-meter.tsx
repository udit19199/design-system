"use client";

import { useState } from "react";
import Frame from "./Frame";
import { StatusMeter, type StatusMeterTheme } from "./status-meter/StatusMeter";

const name = "Status meter";
const hint = "click pill · hover breakdown · copy diagnostics";
const formula = "scaleX(round(r·18)/18) · 160ms/110ms cubic-bezier(0.19,1,0.22,1)";

const SANDBOX_ITEMS = [
  { label: "CPU", sublabel: "4 vCPU", value: 100, max: 100, unit: "%" },
  { label: "Memory", value: 5.2, max: 8.3, unit: "GB" },
  { label: "Disk", value: 14.6, max: 24.4, unit: "GB" },
];

const CONTEXT_BREAKDOWN = {
  label: "Context",
  max: 200,
  unit: "k",
  slices: [
    { label: "Files", value: 61.4 },
    { label: "Tools & MCP", value: 38.6 },
    { label: "Messages", value: 37.8 },
    { label: "System", value: 14.2 },
  ],
};

export default function StatusMeterPiece() {
  const [mode, setMode] = useState<"sandbox" | "context">("sandbox");
  const [theme, setTheme] = useState<StatusMeterTheme>("dark");

  return (
    <Frame
      n={51}
      name={name}
      hint={hint}
      formula={formula}
      readout={mode === "sandbox" ? "100% CPU · 5.2/8.3 GB" : "152.0/200k · 76%"}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "flex-start",
          padding: "16px 20px",
          background: theme === "light" ? "oklch(0.95 0.003 250)" : "transparent",
          transition: "background-color 160ms ease-out",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 10,
            right: 12,
            display: "flex",
            gap: 6,
            zIndex: 2,
          }}
        >
          <button
            type="button"
            onClick={() => setMode((m) => (m === "sandbox" ? "context" : "sandbox"))}
            style={{
              border: "1px solid var(--line)",
              background: "var(--surface)",
              color: "var(--ink-2)",
              font: "500 11px/1 var(--font-mono)",
              padding: "5px 8px",
              borderRadius: 4,
              cursor: "pointer",
            }}
          >
            {mode === "sandbox" ? "Sandbox" : "Context"}
          </button>
          <button
            type="button"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            style={{
              border: "1px solid var(--line)",
              background: "var(--surface)",
              color: "var(--ink-2)",
              font: "500 11px/1 var(--font-mono)",
              padding: "5px 8px",
              borderRadius: 4,
              cursor: "pointer",
            }}
          >
            {theme}
          </button>
        </div>

        {mode === "sandbox" ? (
          <StatusMeter
            key="sandbox"
            theme={theme}
            defaultOpen
            label="Sandbox"
            items={SANDBOX_ITEMS}
            footer="Pauses in 14 min"
            copyable
          />
        ) : (
          <StatusMeter
            key="context"
            theme={theme}
            defaultOpen
            label="Context"
            breakdown={CONTEXT_BREAKDOWN}
            footer="Compacts at 180k"
          />
        )}
      </div>
    </Frame>
  );
}
