"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { X as XIcon, Warning, Info, Spark as Sparkles } from "@/components/br/icons";
import { Check as CheckIcon } from "lucide-react";

/* ─────────────────────────────  SKELETON / PROGRESS / SPINNER  ───────────────────────────── */

export function Skeleton({
  w = "100%",
  h = 14,
  r,
  style,
  className,
  ...rest
}: {
  w?: string | number;
  h?: string | number;
  r?: string | number;
  style?: React.CSSProperties;
  className?: string;
} & Omit<React.HTMLAttributes<HTMLDivElement>, "style">) {
  return (
    <div
      {...rest}
      className={cn("skel", className)}
      style={{ width: w, height: h, borderRadius: r, ...style }}
    />
  );
}

export function Progress({
  value,
  indeterminate,
  className,
  label = indeterminate ? "Loading" : "Progress",
}: {
  value?: number;
  indeterminate?: boolean;
  className?: string;
  label?: string;
}) {
  return (
    <div
      className={cn("br-progress", indeterminate && "indeterminate", className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={indeterminate ? undefined : value}
      aria-valuetext={indeterminate ? "Loading" : undefined}
    >
      <div
        className="fill"
        style={{ width: indeterminate ? undefined : `${value}%` }}
      />
    </div>
  );
}

export function Spinner({ size }: { size?: "sm" | "lg" }) {
  return <div className={cn("progress-circ", size)} role="status" aria-label="Loading" />;
}

/* ─────────────────────────────  ALERT / BANNER  ───────────────────────────── */

export function Alert({
  variant = "default",
  title,
  icon,
  children,
}: {
  variant?: "default" | "accent" | "warn";
  title?: React.ReactNode;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const defaultIcon =
    variant === "warn" ? <Warning size={16} /> : <Info size={16} />;
  return (
    <div className={cn("alert", variant !== "default" && `alert-${variant}`)}>
      <span className="ico">{icon || defaultIcon}</span>
      <div className="body">
        {title && <strong>{title}</strong>}
        {children && <p>{children}</p>}
      </div>
    </div>
  );
}

export function Banner({
  children,
  action,
  onDismiss,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
  onDismiss?: () => void;
}) {
  return (
    <div className="banner">
      <span className="ico">
        <Sparkles size={12} />
      </span>
      <strong>{children}</strong>
      {action}
      {onDismiss && (
        <button className="x" onClick={onDismiss} aria-label="Dismiss" type="button">
          <XIcon size={14} />
        </button>
      )}
    </div>
  );
}

/* ─────────────────────────────  TOAST primitive  ───────────────────────────── */

export function Toast({
  title,
  description,
  onClose,
  icon,
}: {
  title?: React.ReactNode;
  description?: React.ReactNode;
  onClose?: () => void;
  icon?: React.ReactNode;
}) {
  return (
    <div className="toast">
      <span className="ico">{icon || <CheckIcon size={16} strokeWidth={2} />}</span>
      <div>
        {title && <strong>{title}</strong>}
        {description && <p>{description}</p>}
      </div>
      {onClose && (
        <button className="x" onClick={onClose} aria-label="Close" type="button">
          <XIcon size={14} />
        </button>
      )}
    </div>
  );
}
