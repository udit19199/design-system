"use client";

import { useEffect, useState } from "react";

type RatingProps = {
  storageKey: string;
  label: string;
};

export default function Rating({ storageKey, label }: RatingProps) {
  const [value, setValue] = useState(0);
  const [preview, setPreview] = useState(0);

  useEffect(() => {
    try {
      setValue(Number(localStorage.getItem(storageKey)) || 0);
    } catch {}
  }, [storageKey]);

  const set = (next: number) => {
    const resolved = next === value ? 0 : next;
    setValue(resolved);
    try {
      if (resolved) localStorage.setItem(storageKey, String(resolved));
      else localStorage.removeItem(storageKey);
    } catch {}
  };

  return (
    <div className="rate" role="group" aria-label={`${label} rating`}>
      {[1, 2, 3, 4, 5].map((v) => {
        const on = v <= value;
        const pv = !on && v <= preview;
        return (
          <button
            key={v}
            type="button"
            className={"rate-seg" + (on ? " on" : "") + (pv ? " pv" : "")}
            aria-label={`${v} of 5`}
            aria-pressed={v === value}
            onClick={() => set(v)}
            onPointerEnter={() => setPreview(v)}
            onPointerLeave={() => setPreview(0)}
          />
        );
      })}
    </div>
  );
}
