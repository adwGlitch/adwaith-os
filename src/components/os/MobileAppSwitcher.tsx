"use client";

import { useEffect } from "react";
import { PixelIcon } from "./PixelIcon";
import { useActiveId, useWm, useWmState } from "./WindowManager";

interface MobileAppSwitcherProps {
  onClose: () => void;
}

/**
 * Touch-friendly recent/open apps switcher sheet for smartphone viewports.
 * Synchronizes directly with the central window manager.
 */
export function MobileAppSwitcher({ onClose }: MobileAppSwitcherProps) {
  const state = useWmState();
  const activeId = useActiveId();
  const { focus, close, closeAll, minimizeAll } = useWm();

  const wins = Object.values(state.windows).sort((a, b) => b.openedAt - a.openedAt);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="m-switcher-scrim"
      role="dialog"
      aria-modal="true"
      aria-label="Open apps switcher"
      onClick={onClose}
    >
      <div className="m-switcher-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="m-switcher-head">
          <div>
            <strong className="m-switcher-title">Open Apps</strong>
            <span className="m-switcher-count">{wins.length}</span>
          </div>
          <div className="flex items-center gap-2">
            {wins.length > 0 && (
              <button
                type="button"
                className="m-switcher-action"
                onClick={() => {
                  closeAll();
                  onClose();
                }}
              >
                Close All
              </button>
            )}
            <button
              type="button"
              className="m-switcher-action"
              onClick={() => {
                minimizeAll();
                onClose();
              }}
            >
              Home
            </button>
          </div>
        </div>

        {wins.length === 0 ? (
          <p className="m-switcher-empty">No open apps yet. Tap any icon on the home screen to launch.</p>
        ) : (
          <div className="m-switcher-grid" role="list" aria-label="Running applications">
            {wins.map((w) => {
              const isActive = activeId === w.id && !w.minimized;
              return (
                <div
                  key={w.id}
                  role="listitem"
                  className="m-switcher-card"
                  data-active={isActive ? "true" : undefined}
                >
                  <button
                    type="button"
                    className="m-switcher-card-main"
                    onClick={() => {
                      focus(w.id);
                      onClose();
                    }}
                  >
                    <PixelIcon name={w.icon} size={28} />
                    <span className="m-switcher-card-title">{w.title}</span>
                    <span className="m-switcher-card-state">
                      {isActive ? "Active" : w.minimized ? "Home" : "Background"}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="m-switcher-card-close"
                    aria-label={`Close ${w.title}`}
                    onClick={() => close(w.id)}
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
