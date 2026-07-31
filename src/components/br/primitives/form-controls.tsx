"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Check, Minus, Plus } from "@/components/br/icons";

/* ─────────────────────────────  FIELD / INPUT  ───────────────────────────── */

export function Field({
  label,
  hint,
  error,
  action,
  children,
  className,
}: {
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("field", className)}>
      {label && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="field-label">{label}</span>
          {action}
        </div>
      )}
      {children}
      {error ? (
        <span className="field-error">{error}</span>
      ) : hint ? (
        <span className="field-hint">{hint}</span>
      ) : null}
    </label>
  );
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
  suffix?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { icon, suffix, className, ...rest },
  ref
) {
  return (
    <div className="input-wrap">
      {icon && <span className="input-ico">{icon}</span>}
      <input ref={ref} {...rest} className={cn("input", className)} />
      {suffix && <span className="input-affix">{suffix}</span>}
    </div>
  );
});

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className, ...rest }, ref) {
  return <textarea ref={ref} {...rest} className={cn("textarea", className)} />;
});

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  children: React.ReactNode;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { children, ...rest },
  ref
) {
  return (
    <div className="input-wrap select-wrap">
      <select ref={ref} {...rest}>
        {children}
      </select>
    </div>
  );
});

/* ─────────────────────────────  CHECKBOX / RADIO / SWITCH  ───────────────────────────── */

export function Checkbox({
  label,
  checked,
  onChange,
  ...rest
}: { label?: React.ReactNode; checked?: boolean; onChange?: (v: boolean) => void } & Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "type"
>) {
  return (
    <label className="cbx">
      <input
        type="checkbox"
        {...rest}
        checked={checked}
        onChange={(e) => onChange?.(e.target.checked)}
      />
      <span className="box">
        <span className="check">
          <Check size={12} strokeWidth={2.5} />
        </span>
      </span>
      {label && <span>{label}</span>}
    </label>
  );
}

export function Radio({
  label,
  name,
  value,
  checked,
  onChange,
}: {
  label?: React.ReactNode;
  name?: string;
  value: string;
  checked?: boolean;
  onChange?: (v: string) => void;
}) {
  return (
    <label className="rdo">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange?.(value)}
      />
      <span className="dot" />
      {label && <span>{label}</span>}
    </label>
  );
}

export function Switch({
  label,
  checked,
  onChange,
  ...rest
}: {
  label?: React.ReactNode;
  checked?: boolean;
  onChange?: (v: boolean) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "type" | "checked">) {
  return (
    <label className="sw">
      <input
        type="checkbox"
        {...rest}
        checked={checked}
        onChange={(e) => onChange?.(e.target.checked)}
      />
      <span className="track">
        <span className="thumb" />
      </span>
      {label && <span>{label}</span>}
    </label>
  );
}

/* ─────────────────────────────  SLIDER / STEPPER  ───────────────────────────── */

export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label = "Value",
}: {
  value: number;
  onChange?: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <input
      type="range"
      className="br-slider"
      min={min}
      max={max}
      step={step}
      value={value}
      aria-label={label}
      style={{ "--fill": `${pct}%` } as React.CSSProperties}
      onChange={(e) => onChange?.(+e.target.value)}
    />
  );
}

export function Stepper({
  value,
  onChange,
  min = 0,
  max = 99,
  step = 1,
}: {
  value: number;
  onChange?: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <div className="stepper">
      <button onClick={() => onChange?.(Math.max(min, value - step))} aria-label="Decrease" type="button">
        <Minus size={14} />
      </button>
      <span className="value">{value}</span>
      <button onClick={() => onChange?.(Math.min(max, value + step))} aria-label="Increase" type="button">
        <Plus size={14} />
      </button>
    </div>
  );
}
