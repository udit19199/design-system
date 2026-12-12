"use client";

import { useEffect, useState } from "react";
import { presets } from "@/lib/axes";
import { AXES } from "@/lib/ds";
import { Button, Kicker, Segmented } from "@/components/ui";
import { attributes, axisOptions, initial, presetConfig, presetFor, presetOptions, type Config } from "./config";
import Colors from "./Colors";
import TypeSection from "./Type";
import Shape from "./Shape";
import Components from "./Components";
import Portfolio from "./Portfolio";
import Settings from "./Settings";

const KEY = "ds-sink-config";

export default function Sink() {
  const [config, setConfig] = useState<Config>(initial);
  const [copied, setCopied] = useState(false);
  const preset = presetFor(config);
  const version = AXES.map((a) => config[a]).join(".");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Config | null;
      if (saved && AXES.every((a) => typeof saved[a] === "string")) setConfig(saved);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(config));
    } catch {}
  }, [config]);

  const copy = () => {
    navigator.clipboard.writeText(attributes(config)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    });
  };

  return (
    <div className="sink" data-ds {...Object.fromEntries(AXES.map((a) => [`data-${a}`, config[a]]))}>
      <header className="sink-head">
        <Kicker>Design system</Kicker>
        <h1 className="sink-title">One look, seven dials</h1>
        <p className="sink-lede">
          Every token and component below is the real one. Pick a preset or turn any axis; the attributes at the bottom
          reproduce this exact look in any project.
        </p>
        <div className="sink-controls">
          <div className="sink-control sink-control-wide">
            <span className="sink-control-label">Preset</span>
            <Segmented
              label="Preset"
              options={presetOptions}
              value={preset}
              onChange={(p) => setConfig(presetConfig(p))}
            />
            <span className="sink-control-note">{preset ? presets[preset].note : "Custom mix."}</span>
          </div>
          {AXES.map((a) => (
            <div className="sink-control" key={a}>
              <span className="sink-control-label">{a}</span>
              <Segmented
                label={a}
                size="sm"
                options={axisOptions(a)}
                value={config[a]}
                onChange={(v) => setConfig({ ...config, [a]: v })}
              />
            </div>
          ))}
        </div>
        <div className="sink-export">
          <code className="sink-code">{`<html ${attributes(config)}>`}</code>
          <Button size="sm" onClick={copy}>
            {copied ? "Copied" : "Copy attributes"}
          </Button>
        </div>
      </header>
      <Colors version={version} />
      <TypeSection version={version} />
      <Shape />
      <Components />
      <Portfolio />
      <Settings />
    </div>
  );
}
