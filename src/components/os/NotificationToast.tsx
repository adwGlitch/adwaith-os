"use client";

import { PixelIcon } from "./PixelIcon";

export interface DesktopNotification {
  id: number;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface NotificationToastProps {
  items: DesktopNotification[];
  onDismiss: (id: number) => void;
  onMuteTips?: () => void;
}

/** Tasteful, dismissible Windows-style tray notification balloons. */
export function NotificationToast({ items, onDismiss, onMuteTips }: NotificationToastProps) {
  if (!items.length) return null;
  return (
    <div className="toast-stack" aria-live="polite" aria-label="Desktop notifications">
      {items.map((n) => (
        <div key={n.id} className="toast-win" role="status">
          <div className="win-title" style={{ height: 24, fontSize: 13 }}>
            <PixelIcon name="bell" size={14} />
            <span className="win-title-text">{n.title}</span>
            <button
              type="button"
              className="win-ctl"
              aria-label={`Dismiss ${n.title}`}
              onClick={() => onDismiss(n.id)}
            >
              ✕
            </button>
          </div>
          <div className="bg-[var(--c-paper)] p-2.5 text-[13px] leading-snug text-[var(--c-ink)]">
            <p className="m-0">{n.body}</p>
            <div className="mt-2 flex flex-wrap items-center justify-end gap-1.5">
              {onMuteTips ? (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    onMuteTips();
                    onDismiss(n.id);
                  }}
                >
                  Mute tips
                </button>
              ) : null}
              {n.actionLabel && n.onAction ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    n.onAction?.();
                    onDismiss(n.id);
                  }}
                >
                  {n.actionLabel}
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
