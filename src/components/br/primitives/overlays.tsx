"use client";

import * as React from "react";
import { X as XIcon } from "@/components/br/icons";

/* ─────────────────────────────  DIALOG / SHEET / DRAWER  ───────────────────────────── */

function useEscape(handler?: () => void, active?: boolean) {
  React.useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handler?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handler, active]);
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
}) {
  useEscape(onClose, open);
  if (!open) return null;
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="dialog" role="dialog" aria-modal="true">
        <div className="dialog-head">
          <div>
            {title && <h3>{title}</h3>}
            {description && <p>{description}</p>}
          </div>
          <button className="dialog-close" onClick={onClose} aria-label="Close" type="button">
            <XIcon size={16} />
          </button>
        </div>
        {children && <div className="dialog-body">{children}</div>}
        {footer && <div className="dialog-foot">{footer}</div>}
      </div>
    </>
  );
}

export function Sheet({
  open,
  onClose,
  title,
  description,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
}) {
  useEscape(onClose, open);
  if (!open) return null;
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="sheet">
        <div className="sheet-head">
          <div>
            {title && <h3>{title}</h3>}
            {description && <p>{description}</p>}
          </div>
          <button className="dialog-close" onClick={onClose} aria-label="Close" type="button">
            <XIcon size={16} />
          </button>
        </div>
        <div className="sheet-body">{children}</div>
        {footer && <div className="sheet-foot">{footer}</div>}
      </div>
    </>
  );
}

export function Drawer({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children?: React.ReactNode;
}) {
  useEscape(onClose, open);
  if (!open) return null;
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="drawer">
        <div className="handle" />
        {children}
      </div>
    </>
  );
}

export function Tooltip({
  label,
  kbd,
  children,
}: {
  label: React.ReactNode;
  kbd?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <span className="tt-wrap">
      {children}
      <span className="tt tt-top">
        {label}
        {kbd && <span className="kbd">{kbd}</span>}
      </span>
    </span>
  );
}

/* ─────────────────────────────  DROPDOWN MENU (anchored)  ───────────────────────────── */

export interface MenuItem {
  text?: React.ReactNode;
  icon?: React.ReactNode;
  kbd?: React.ReactNode;
  onClick?: () => void;
  sep?: boolean;
  label?: React.ReactNode;
}

export function Menu({ items, style }: { items: MenuItem[]; style?: React.CSSProperties }) {
  return (
    <div className="menu" style={style}>
      {items.map((it, i) => {
        if (it.sep) return <div key={i} className="menu-sep" />;
        if (it.label && !it.text) return <div key={i} className="menu-label">{it.label}</div>;
        return (
          <button key={i} type="button" className="menu-item" onClick={it.onClick}>
            {it.icon}
            <span>{it.text}</span>
            {it.kbd && <span className="kbd">{it.kbd}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Dropdown({
  trigger,
  items,
  align = "start",
}: {
  trigger: React.ReactNode;
  items: MenuItem[];
  align?: "start" | "end";
}) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);
  useEscape(() => setOpen(false), open);
  return (
    <div ref={ref} style={{ position: "relative", display: "inline-block" }}>
      <span onClick={() => setOpen((o) => !o)} style={{ cursor: "pointer" }}>
        {trigger}
      </span>
      {open && (
        <Menu
          items={items}
          style={{
            top: "calc(100% + 6px)",
            [align === "end" ? "right" : "left"]: 0,
          }}
        />
      )}
    </div>
  );
}
