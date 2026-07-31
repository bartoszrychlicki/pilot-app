"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Badge } from "./buttons";

/* ─────────────────────────────  TABS  ───────────────────────────── */

export function TabsUnderline<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange?: (v: T) => void;
  options: { value: T; label: React.ReactNode }[];
}) {
  return (
    <div className="tabs-underline" role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange?.(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function TabsPills<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange?: (v: T) => void;
  options: { value: T; label: React.ReactNode }[];
}) {
  return (
    <div className="tabs-pills" role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange?.(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { label: React.ReactNode; href?: string }[] }) {
  return (
    <nav className="crumbs">
      {items.map((it, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="sep">/</span>}
          {i === items.length - 1 ? (
            <span className="current">{it.label}</span>
          ) : (
            <a href={it.href || "#"}>{it.label}</a>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

/* ─────────────────────────────  SIDEBAR  ───────────────────────────── */

export interface SidebarItem {
  icon?: React.ReactNode;
  label: React.ReactNode;
  active?: boolean;
  badge?: React.ReactNode;
  onClick?: () => void;
}
export interface SidebarSection {
  label?: React.ReactNode;
  items: SidebarItem[];
}

export interface SidebarProps {
  sections: SidebarSection[];
  children?: React.ReactNode;
  shortcutHints?: boolean;
  shortcutHintDelay?: number;
}

function isEditableShortcutTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable;
}

export function Sidebar({
  sections,
  children,
  shortcutHints = false,
  shortcutHintDelay = 700,
}: SidebarProps) {
  const [shortcutsVisible, setShortcutsVisible] = React.useState(false);
  const shortcutsVisibleRef = React.useRef(false);
  const hideTimerRef = React.useRef<number | null>(null);
  const itemRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const shortcutCount = React.useMemo(
    () => Math.min(9, sections.reduce((count, section) => count + section.items.length, 0)),
    [sections]
  );

  const clearHideTimer = React.useCallback(() => {
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const setShortcutVisibility = React.useCallback(
    (visible: boolean) => {
      clearHideTimer();
      shortcutsVisibleRef.current = visible;
      setShortcutsVisible(visible);
    },
    [clearHideTimer]
  );

  React.useEffect(() => {
    if (!shortcutHints || shortcutCount === 0) return;

    const scheduleHide = () => {
      clearHideTimer();
      hideTimerRef.current = window.setTimeout(() => {
        shortcutsVisibleRef.current = false;
        setShortcutsVisible(false);
      }, shortcutHintDelay);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (isEditableShortcutTarget(event.target)) return;

      const modifierActive = event.metaKey || event.ctrlKey || event.key === "Meta" || event.key === "Control";
      if (modifierActive) {
        setShortcutVisibility(true);
        return;
      }

      if (!shortcutsVisibleRef.current || !/^[1-9]$/.test(event.key)) return;

      const index = Number(event.key) - 1;
      const item = itemRefs.current[index];
      if (!item) return;

      event.preventDefault();
      item.focus();
      item.click();
      setShortcutVisibility(false);
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === "Meta" || event.key === "Control" || (!event.metaKey && !event.ctrlKey)) {
        scheduleHide();
      }
    };

    const onBlur = () => setShortcutVisibility(false);
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") setShortcutVisibility(false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      clearHideTimer();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [clearHideTimer, shortcutHintDelay, shortcutHints, shortcutCount, setShortcutVisibility]);

  let itemIndex = 0;

  return (
    <aside className={cn("br-sidebar", shortcutHints && "shortcuts-enabled", shortcutsVisible && "shortcuts-visible")}>
      {sections.map((s, i) => (
        <React.Fragment key={i}>
          {s.label && <div className="section-label">{s.label}</div>}
          {s.items.map((it, j) => {
            const shortcutIndex = itemIndex++;
            const shortcut = shortcutHints && shortcutIndex < 9 ? String(shortcutIndex + 1) : null;

            return (
              <button
                key={j}
                ref={(node) => {
                  itemRefs.current[shortcutIndex] = node;
                }}
                type="button"
                className={cn("item", it.active && "active")}
                onClick={it.onClick}
                aria-keyshortcuts={shortcut || undefined}
              >
                {it.icon}
                <span className="item-label">{it.label}</span>
                {it.badge != null && <Badge>{it.badge}</Badge>}
                {shortcut && (
                  <span className="shortcut-hint" aria-hidden="true">
                    {shortcut}
                  </span>
                )}
              </button>
            );
          })}
        </React.Fragment>
      ))}
      {children}
    </aside>
  );
}

/* ─────────────────────────────  TABLE  ───────────────────────────── */

export interface TableColumn<T> {
  key: string;
  label: React.ReactNode;
  numeric?: boolean;
  kind?: "user" | "actions";
  render?: (row: T) => React.ReactNode;
}

export function Table<T extends Record<string, unknown>>({
  title,
  actions,
  columns,
  rows,
}: {
  title?: React.ReactNode;
  actions?: React.ReactNode;
  columns: TableColumn<T>[];
  rows: T[];
}) {
  return (
    <div className="table-wrap">
      {(title || actions) && (
        <div className="table-head">
          <span className="title">{title}</span>
          <div className="actions">{actions}</div>
        </div>
      )}
      <table className="tbl">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} className={c.numeric ? "num" : ""}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {columns.map((c) => (
                <td key={c.key} className={cn(c.numeric && "num", c.kind)}>
                  {c.render ? c.render(r) : (r[c.key] as React.ReactNode)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
