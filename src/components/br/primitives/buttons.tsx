"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { X as XIcon } from "@/components/br/icons";

/* ─────────────────────────────  BUTTON  ───────────────────────────── */

type ButtonVariant = "primary" | "ink" | "ghost" | "quiet" | "danger";
type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  children?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size, icon, iconRight, children, className, ...rest },
  ref
) {
  const sizeCls = size === "sm" ? "btn-sm" : size === "lg" ? "btn-lg" : "";
  return (
    <button
      ref={ref}
      {...rest}
      className={cn("btn", `btn-${variant}`, sizeCls, !children && "btn-icon", className)}
    >
      {icon}
      {children}
      {iconRight && <span className="ico-r">{iconRight}</span>}
    </button>
  );
});

export interface ButtonGroupOption<T extends string = string> {
  value: T;
  label: React.ReactNode;
}

export function ButtonGroup<T extends string>({
  value,
  onChange,
  options,
  "aria-label": ariaLabel = "Options",
}: {
  value: T;
  onChange?: (v: T) => void;
  options: ButtonGroupOption<T>[];
  "aria-label"?: string;
}) {
  return (
    <div className="btn-group" role="group" aria-label={ariaLabel}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className="btn"
          aria-pressed={value === o.value}
          onClick={() => onChange?.(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ─────────────────────────────  BADGE  ───────────────────────────── */

type BadgeVariant = "default" | "accent" | "solid" | "ink" | "success";

export function Badge({
  variant = "default",
  children,
  dot,
  className,
}: {
  variant?: BadgeVariant;
  children: React.ReactNode;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("badge", variant !== "default" && `badge-${variant}`, className)}>
      {dot && <span className="dot" />}
      {children}
    </span>
  );
}

/* ─────────────────────────────  CHIP  ───────────────────────────── */

export function Chip({
  pressed,
  onPressedChange,
  onRemove,
  children,
  className,
}: {
  pressed?: boolean;
  onPressedChange?: (p: boolean) => void;
  onRemove?: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={cn("chip", className)}
      aria-pressed={pressed || undefined}
      onClick={() => onPressedChange?.(!pressed)}
    >
      {children}
      {onRemove && (
        <span
          className="x"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
        >
          <XIcon size={12} />
        </span>
      )}
    </button>
  );
}
