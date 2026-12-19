"use client";

import {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ComponentPropsWithoutRef, ReactNode, RefObject } from "react";
import "./StatusMeter.css";

const DEFAULT_SLICE_COLORS = [
  "var(--sm-slice-1)",
  "var(--sm-slice-2)",
  "var(--sm-slice-3)",
  "var(--sm-slice-4)",
] as const;

const finiteOrZero = (n: number) => (Number.isFinite(n) ? n : 0);
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, finiteOrZero(n)));

export type StatusMeterTheme = "dark" | "light" | "system";
export type StatusMeterShape = "pill" | "circle";

export interface MeterItem {
  id?: string;
  label: string;
  sublabel?: string;
  value: number;
  max?: number;
  unit?: string;
  decimals?: number;
  alertThreshold?: number;
}

export interface BreakdownSlice {
  id?: string;
  label: string;
  value: number;
  color?: string;
}

interface StatusMeterContextValue {
  open: boolean;
  setOpen: (next: boolean, restoreFocus?: boolean) => void;
  popoverId: string;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

const StatusMeterContext = createContext<StatusMeterContextValue | null>(null);

function useStatusMeterContext() {
  const ctx = useContext(StatusMeterContext);
  if (!ctx) throw new Error("StatusMeter compound components must be used inside <StatusMeter.Root>");
  return ctx;
}

export const LedMeter = memo(function LedMeter({
  ratio,
  segments = 18,
  alert = false,
  variant = "row",
  gradient,
  threshold,
}: {
  ratio: number;
  segments?: number;
  alert?: boolean;
  variant?: "pill" | "row";
  gradient?: string;
  threshold?: number;
}) {
  const clamped = clamp(ratio, 0, 1);
  const snapped = segments > 0 ? Math.round(clamped * segments) / segments : 0;
  const notchLeft =
    variant === "row" && threshold !== undefined && threshold > 0 && threshold < 1
      ? `${(Math.round(clamp(threshold, 0, 1) * segments) / segments) * 100}%`
      : null;

  const meter = (
    <div className={`sm-meter sm-meter--${variant}`} aria-hidden="true">
      <div className="sm-meter-inner">
        <div
          className="sm-meter-fill"
          data-alert={!gradient && alert}
          style={
            gradient
              ? { background: gradient, transform: "scaleX(1)" }
              : { transform: `scaleX(${snapped})` }
          }
        />
      </div>
    </div>
  );

  if (!notchLeft) return meter;
  return (
    <div className="sm-meter-wrap" aria-hidden="true">
      {meter}
      <span className="sm-notch" style={{ left: notchLeft }} />
    </div>
  );
});

export interface StatusMeterRootProps extends ComponentPropsWithoutRef<"div"> {
  theme?: StatusMeterTheme;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

function StatusMeterRoot({
  theme = "dark",
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className,
  children,
  ...props
}: StatusMeterRootProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverId = useId();

  const setOpen = useCallback(
    (next: boolean, restoreFocus = false) => {
      if (!isControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
      if (!next && restoreFocus) triggerRef.current?.focus();
    },
    [isControlled, onOpenChange]
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false, true);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, setOpen]);

  const ctx = useMemo(
    () => ({ open, setOpen, popoverId, triggerRef }),
    [open, setOpen, popoverId]
  );

  return (
    <StatusMeterContext.Provider value={ctx}>
      <div
        ref={rootRef}
        data-theme={theme}
        className={className ? `sm-root ${className}` : "sm-root"}
        {...props}
      >
        {children}
      </div>
    </StatusMeterContext.Provider>
  );
}

export interface StatusMeterTriggerProps extends Omit<ComponentPropsWithoutRef<"button">, "children"> {
  label: string;
  ratio: number;
  shape?: StatusMeterShape;
  alert?: boolean;
  muted?: boolean;
}

function StatusMeterTrigger({
  label,
  ratio,
  shape = "pill",
  alert = false,
  muted = false,
  className,
  onClick,
  ...props
}: StatusMeterTriggerProps) {
  const { open, setOpen, popoverId, triggerRef } = useStatusMeterContext();
  const safeRatio = muted ? 0 : clamp(ratio, 0, 1);
  const isAlert = !muted && alert;
  const r = 6.2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - safeRatio);
  const classes = ["sm-pill", shape === "circle" ? "sm-pill--circle" : "", className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      ref={triggerRef}
      type="button"
      className={classes}
      aria-label={shape === "circle" ? `${label} (${Math.round(safeRatio * 100)}%)` : undefined}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={popoverId}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) setOpen(!open);
      }}
      {...props}
    >
      {shape === "circle" ? (
        <svg className="sm-ring" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <circle className="sm-ring-track" cx="8" cy="8" r={r} strokeWidth="2" />
          <circle
            className="sm-ring-fill"
            data-alert={isAlert}
            cx="8"
            cy="8"
            r={r}
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
          />
        </svg>
      ) : (
        <>
          <span className="sm-pill-label" data-muted={muted}>
            {label}
          </span>
          <LedMeter ratio={safeRatio} segments={6} alert={isAlert} variant="pill" />
        </>
      )}
    </button>
  );
}

export interface StatusMeterPopoverProps extends ComponentPropsWithoutRef<"div"> {
  label?: string;
}

function StatusMeterPopover({
  label = "Status details",
  className,
  children,
  ...props
}: StatusMeterPopoverProps) {
  const { open, popoverId } = useStatusMeterContext();
  return (
    <div
      id={popoverId}
      role="dialog"
      aria-label={label}
      className={className ? `sm-popover ${className}` : "sm-popover"}
      data-open={open}
      inert={!open}
      {...props}
    >
      {children}
    </div>
  );
}

export interface StatusMeterRowProps {
  label: string;
  sublabel?: string;
  value: number;
  max?: number;
  unit?: string;
  decimals?: number;
  muted?: boolean;
  alertThreshold?: number;
  showThreshold?: boolean;
}

const StatusMeterRow = memo(function StatusMeterRow({
  label,
  sublabel,
  value,
  max = 100,
  unit = "%",
  decimals,
  muted = false,
  alertThreshold = 0.9,
  showThreshold = false,
}: StatusMeterRowProps) {
  const safeValue = Math.max(0, finiteOrZero(value));
  const safeMax = Math.max(0, finiteOrZero(max));
  const ratio = muted || safeMax <= 0 ? 0 : clamp(safeValue / safeMax, 0, 1);
  const alert = !muted && ratio >= alertThreshold;
  const isPercent = unit === "%";
  const precision = decimals ?? (isPercent ? 0 : 1);

  return (
    <div>
      <div className="sm-row-top">
        <span>
          <span className="sm-label">{label}</span>
          {sublabel ? <span className="sm-sub">{sublabel}</span> : null}
        </span>
        <span className="sm-val" data-alert={alert}>
          {isPercent ? (
            `${Math.round(clamp(safeValue, 0, safeMax || 100))}%`
          ) : (
            <>
              {safeValue.toFixed(precision)}
              <span className="sm-slash">/</span>
              <span className="sm-denom">{safeMax.toFixed(precision)}</span>
              {unit ? <span className="sm-unit">&nbsp;{unit}</span> : null}
            </>
          )}
        </span>
      </div>
      <LedMeter
        ratio={ratio}
        segments={18}
        alert={alert}
        variant="row"
        threshold={showThreshold ? alertThreshold : undefined}
      />
    </div>
  );
});

export interface StatusMeterBreakdownProps {
  label: string;
  max: number;
  unit?: string;
  decimals?: number;
  slices: BreakdownSlice[];
  muted?: boolean;
  alertThreshold?: number;
  showThreshold?: boolean;
}

const StatusMeterBreakdown = memo(function StatusMeterBreakdown({
  label,
  max,
  unit = "k",
  decimals = 1,
  slices,
  muted = false,
  alertThreshold = 0.9,
  showThreshold = true,
}: StatusMeterBreakdownProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const safeMax = Math.max(0, finiteOrZero(max));
  const total = slices.reduce((acc, s) => acc + Math.max(0, finiteOrZero(s.value)), 0);
  const ratio = muted || safeMax <= 0 ? 0 : clamp(total / safeMax, 0, 1);
  const totalPct = Math.round(ratio * 100);
  const alert = !muted && ratio >= alertThreshold;

  const { gradient, resolvedColors } = useMemo(() => {
    const colors = slices.map((s, idx) =>
      alert && idx === 0
        ? "var(--sm-alert)"
        : s.color ?? DEFAULT_SLICE_COLORS[idx % DEFAULT_SLICE_COLORS.length]
    );
    const segs = 18;
    const totalTicks = muted ? 0 : Math.min(segs, Math.round(ratio * segs));
    if (totalTicks === 0 || safeMax <= 0) {
      return { gradient: "transparent", resolvedColors: colors };
    }

    let used = 0;
    const stops: string[] = [];
    slices.forEach((s, idx) => {
      const val = Math.max(0, finiteOrZero(s.value));
      const remaining = totalTicks - used;
      if (remaining <= 0 || val <= 0) return;
      const share =
        idx === slices.length - 1
          ? remaining
          : Math.min(remaining, Math.max(1, Math.round((val / safeMax) * segs)));
      const start = (used / segs) * 100;
      const end = ((used + share) / segs) * 100;
      const col = hoveredIdx !== null && hoveredIdx !== idx ? "var(--sm-slice-dim)" : colors[idx];
      stops.push(`${col} ${start.toFixed(3)}% ${end.toFixed(3)}%`);
      used += share;
    });
    stops.push(`transparent ${((used / segs) * 100).toFixed(3)}% 100%`);
    return {
      gradient: `linear-gradient(to right, ${stops.join(", ")})`,
      resolvedColors: colors,
    };
  }, [alert, hoveredIdx, muted, ratio, safeMax, slices]);

  return (
    <div>
      <div className="sm-row-top">
        <span>
          <span className="sm-label">{label}</span>
          <span className="sm-sub">{totalPct}%</span>
        </span>
        <span className="sm-val" data-alert={alert}>
          {total.toFixed(decimals)}
          <span className="sm-slash">/</span>
          <span className="sm-denom">{safeMax.toFixed(0)}</span>
          {unit ? <span className="sm-unit">&nbsp;{unit}</span> : null}
        </span>
      </div>
      <LedMeter
        ratio={ratio}
        segments={18}
        alert={alert}
        variant="row"
        gradient={gradient}
        threshold={showThreshold ? alertThreshold : undefined}
      />
      <div className="sm-breakdown" onMouseLeave={() => setHoveredIdx(null)}>
        {slices.map((s, idx) => {
          const val = Math.max(0, finiteOrZero(s.value));
          const pct = safeMax > 0 ? Math.round((val / safeMax) * 100) : 0;
          const isActive = hoveredIdx === idx;
          const isDim = hoveredIdx !== null && hoveredIdx !== idx;
          return (
            <div
              key={s.id ?? s.label}
              className="sm-b-row"
              data-active={isActive}
              data-dim={isDim}
              onMouseEnter={() => setHoveredIdx(idx)}
            >
              <span className="sm-b-left">
                <span className="sm-swatch" style={{ background: resolvedColors[idx] }} />
                <span className="sm-b-label">{s.label}</span>
              </span>
              <span className="sm-b-val">
                <span className="sm-b-num">
                  {val.toFixed(decimals)}
                  {unit}
                </span>
                <span className="sm-b-pct">{pct}%</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
});

export interface StatusMeterFooterProps {
  text?: string;
  copyText?: string;
  copyLabel?: string;
  onCopy?: (text: string) => void;
  action?: ReactNode;
}

function StatusMeterFooter({
  text,
  copyText,
  copyLabel = "Copy diagnostics",
  onCopy,
  action,
}: StatusMeterFooterProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    []
  );

  const handleCopy = useCallback(async () => {
    if (!copyText) return;
    if (onCopy) {
      onCopy(copyText);
    } else {
      if (!navigator.clipboard?.writeText) return;
      try {
        await navigator.clipboard.writeText(copyText);
      } catch {
        return;
      }
    }
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1500);
  }, [copyText, onCopy]);

  return (
    <div className="sm-foot">
      <span className="sm-foot-text" title={text}>
        {text}
      </span>
      <span className="sm-foot-right">
        {action}
        {copyText ? (
          <>
            <span className="sm-copied" data-show={copied} aria-hidden="true">
              Copied
            </span>
            <span className="sm-sr-only" role="status" aria-live="polite">
              {copied ? "Copied diagnostics" : ""}
            </span>
            <button
              type="button"
              className="sm-copy"
              aria-label={copyLabel}
              data-copied={copied}
              onClick={handleCopy}
            >
              <svg
                className="sm-icon sm-icon--copy"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect width="14" height="14" x="8" y="8" rx="2" />
                <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
              </svg>
              <svg
                className="sm-icon sm-icon--check"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </button>
          </>
        ) : null}
      </span>
    </div>
  );
}

export interface StatusMeterProps extends Omit<StatusMeterRootProps, "children" | "onCopy"> {
  label: string;
  shape?: StatusMeterShape;
  items?: MeterItem[];
  breakdown?: Omit<StatusMeterBreakdownProps, "muted" | "alertThreshold">;
  footer?: string;
  footerAction?: ReactNode;
  copyable?: boolean;
  muted?: boolean;
  alertThreshold?: number;
  onCopy?: (diagnostics: string) => void;
}

function StatusMeterBase({
  label,
  shape,
  items,
  breakdown,
  footer,
  footerAction,
  copyable = false,
  muted = false,
  alertThreshold = 0.9,
  onCopy,
  ...rootProps
}: StatusMeterProps) {
  const resolvedShape: StatusMeterShape = shape ?? (breakdown && !items?.length ? "circle" : "pill");
  const showCopy = copyable || Boolean(onCopy);
  const { pillRatio, pillAlert, copyText } = useMemo(() => {
    const ratios: number[] = [];
    const parts: string[] = [label];

    if (breakdown) {
      const safeMax = Math.max(0, finiteOrZero(breakdown.max));
      const total = breakdown.slices.reduce((a, s) => a + Math.max(0, finiteOrZero(s.value)), 0);
      const r = muted || safeMax <= 0 ? 0 : clamp(total / safeMax, 0, 1);
      ratios.push(r);
      const u = breakdown.unit ?? "k";
      const d = breakdown.decimals ?? 1;
      parts.push(
        `${breakdown.label} ${total.toFixed(d)}/${safeMax.toFixed(0)}${u} (${breakdown.slices
          .map((s) => `${s.label} ${Math.max(0, finiteOrZero(s.value)).toFixed(d)}${u}`)
          .join(", ")})`
      );
    }

    if (items) {
      items.forEach((item) => {
        const val = Math.max(0, finiteOrZero(item.value));
        const max = Math.max(0, finiteOrZero(item.max ?? 100));
        const r = muted || max <= 0 ? 0 : clamp(val / max, 0, 1);
        ratios.push(r);
        const u = item.unit ?? "%";
        if (u === "%") {
          parts.push(`${item.label} ${Math.round(clamp(val, 0, 100))}%`);
        } else {
          const d = item.decimals ?? 1;
          parts.push(`${item.label} ${val.toFixed(d)}/${max.toFixed(d)} ${u}`.trim());
        }
      });
    }

    const top = ratios.length > 0 ? Math.max(...ratios) : 0;
    return {
      pillRatio: top,
      pillAlert: !muted && top >= alertThreshold,
      copyText: parts.join(" · "),
    };
  }, [alertThreshold, breakdown, items, label, muted]);

  return (
    <StatusMeterRoot {...rootProps}>
      <StatusMeterPopover label={`${label} details`}>
        {breakdown ? (
          <StatusMeterBreakdown
            {...breakdown}
            muted={muted}
            alertThreshold={alertThreshold}
          />
        ) : null}
        {items && items.length > 0 ? (
          <div className="sm-rows">
            {items.map((item) => (
              <StatusMeterRow
                key={item.id ?? item.label}
                label={item.label}
                sublabel={item.sublabel}
                value={item.value}
                max={item.max}
                unit={item.unit}
                decimals={item.decimals}
                muted={muted}
                alertThreshold={item.alertThreshold ?? alertThreshold}
              />
            ))}
          </div>
        ) : null}
        {footer || footerAction || showCopy ? (
          <StatusMeterFooter
            text={footer}
            copyText={showCopy ? copyText : undefined}
            copyLabel={`Copy ${label.toLowerCase()} diagnostics`}
            onCopy={onCopy}
            action={footerAction}
          />
        ) : null}
      </StatusMeterPopover>
      <StatusMeterTrigger
        label={label}
        shape={resolvedShape}
        ratio={pillRatio}
        alert={pillAlert}
        muted={muted}
      />
    </StatusMeterRoot>
  );
}

export const StatusMeter = Object.assign(StatusMeterBase, {
  Root: StatusMeterRoot,
  Trigger: StatusMeterTrigger,
  Popover: StatusMeterPopover,
  Row: StatusMeterRow,
  Breakdown: StatusMeterBreakdown,
  Footer: StatusMeterFooter,
});
