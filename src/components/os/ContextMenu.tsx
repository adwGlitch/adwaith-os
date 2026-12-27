"use client";

import { useEffect, useRef } from "react";

export interface ContextMenuItem {
  id: string;
  label: string;
  checked?: boolean;
  onSelect: () => void;
  separatorBefore?: boolean;
}

interface ContextMenuProps {
  x: number;
  y: number;
  items: ContextMenuItem[];
  onClose: () => void;
}

/** Retro Windows 95/98-styled right-click popup menu clamped within the viewport. */
export function ContextMenu({ x, y, items, onClose }: ContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (ref.current?.contains(e.target as Node)) return;
      onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    ref.current?.querySelector<HTMLElement>("button")?.focus();
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const left = typeof window === "undefined" ? x : Math.min(x, Math.max(8, window.innerWidth - 230));
  const top = typeof window === "undefined" ? y : Math.min(y, Math.max(8, window.innerHeight - items.length * 32 - 56));

  return (
    <div
      ref={ref}
      className="ctx-menu"
      role="menu"
      aria-label="Desktop context menu"
      style={{ left, top }}
    >
      {items.map((item) => (
        <div key={item.id}>
          {item.separatorBefore ? <div className="start-sep" role="separator" /> : null}
          <button
            type="button"
            role="menuitem"
            className="ctx-item"
            onClick={() => {
              item.onSelect();
              onClose();
            }}
          >
            <span aria-hidden="true" className="inline-block w-3 text-center">
              {item.checked ? "✓" : ""}
            </span>
            <span className="flex-1">{item.label}</span>
          </button>
        </div>
      ))}
    </div>
  );
}
