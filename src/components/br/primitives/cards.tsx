"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Arrow } from "@/components/br/icons";
import { Badge } from "./buttons";

/* ─────────────────────────────  CARD / STAT CARD / CASE CARD  ───────────────────────────── */

export function Card({
  children,
  interactive,
  className,
  ...rest
}: { children: React.ReactNode; interactive?: boolean; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} className={cn("card", interactive && "interactive", className)}>
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  unit,
  trend,
  footer,
  sparkline,
  accent,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  unit?: React.ReactNode;
  trend?: string;
  footer?: React.ReactNode;
  sparkline?: string;
  accent?: boolean;
}) {
  const trendNeg = trend?.toString().startsWith("-");
  return (
    <div className={cn("stat-card", accent && "accent")}>
      <div className="stat-head">
        <span>{label}</span>
        {trend && (
          <span className={cn("trend", trendNeg && "down")}>
            <span
              style={{
                transform: trendNeg ? "rotate(45deg)" : "rotate(-45deg)",
                display: "inline-block",
              }}
            >
              <Arrow size={12} />
            </span>
            {trend}
          </span>
        )}
      </div>
      <div className="stat-num">
        {value}
        {unit && <span className="unit">{unit}</span>}
      </div>
      {footer && <div className="stat-foot">{footer}</div>}
      {sparkline && (
        <svg className="spark" viewBox="0 0 86 38" preserveAspectRatio="none">
          <path d={sparkline} />
        </svg>
      )}
    </div>
  );
}

export function CaseCard({
  days,
  year,
  title,
  desc,
  tags,
  placeholder,
}: {
  days?: string | number;
  year?: string | number;
  title: React.ReactNode;
  desc?: React.ReactNode;
  tags?: string[];
  placeholder?: React.ReactNode;
}) {
  return (
    <article className="case-card">
      <div className="case-img-wrap">
        <div className="case-img">{placeholder || "project shot"}</div>
      </div>
      <div className="case-body">
        <div className="case-top">
          <span>{year || "2026"}</span>
          {days && <Badge variant="accent">{days} days</Badge>}
        </div>
        <h3>{title}</h3>
        {desc && <p>{desc}</p>}
        {tags && (
          <div className="case-tags">
            {tags.map((t) => (
              <Badge key={t}>{t}</Badge>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

/* ─────────────────────────────  AVATAR  ───────────────────────────── */

export function Avatar({
  src,
  alt,
  fallback,
  size,
  accent,
  className,
}: {
  src?: string;
  alt?: string;
  fallback?: React.ReactNode;
  size?: "sm" | "lg";
  accent?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("avatar", size, accent && "accent", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- BR-UI registry consumers are not guaranteed to run on Next.js. */}
      {src ? <img src={src} alt={alt} /> : fallback}
    </span>
  );
}

export function AvatarStack({
  avatars,
  more,
}: {
  avatars: Array<{ fallback?: React.ReactNode; accent?: boolean }>;
  more?: number;
}) {
  return (
    <div className="avatar-stack">
      {avatars.map((a, i) => (
        <Avatar key={i} {...a} />
      ))}
      {more != null && <span className="more">+{more}</span>}
    </div>
  );
}
