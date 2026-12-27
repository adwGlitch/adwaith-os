"use client";

import { useEffect, useState } from "react";

interface BatteryManagerLike extends EventTarget {
  level: number;
  charging: boolean;
}

/**
 * Compact smartphone OS status bar (visible <= 767px via `.m-status` CSS).
 * Shows live clock, ADWAITH.OS identity, online/offline connectivity, and battery level
 * when the browser exposes the Battery Status API (no fabricated percentages).
 */
export function MobileStatusBar() {
  const [time, setTime] = useState("");
  const [online, setOnline] = useState(true);
  const [battery, setBattery] = useState<{ pct: number; charging: boolean } | null>(null);

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setTime(d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }));
    };
    tick();
    const id = window.setInterval(tick, 15_000);

    const syncOnline = () => setOnline(navigator.onLine);
    syncOnline();
    window.addEventListener("online", syncOnline);
    window.addEventListener("offline", syncOnline);

    let mgr: BatteryManagerLike | null = null;
    const onBat = () => {
      if (!mgr) return;
      setBattery({ pct: Math.round(mgr.level * 100), charging: mgr.charging });
    };
    const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryManagerLike> };
    if (typeof nav.getBattery === "function") {
      void nav
        .getBattery()
        .then((b) => {
          mgr = b;
          onBat();
          b.addEventListener("levelchange", onBat);
          b.addEventListener("chargingchange", onBat);
        })
        .catch(() => {
          /* Battery API unsupported or blocked */
        });
    }

    return () => {
      window.clearInterval(id);
      window.removeEventListener("online", syncOnline);
      window.removeEventListener("offline", syncOnline);
      if (mgr) {
        mgr.removeEventListener("levelchange", onBat);
        mgr.removeEventListener("chargingchange", onBat);
      }
    };
  }, []);

  return (
    <header className="m-status" aria-label="Status bar">
      <span className="m-status-time" suppressHydrationWarning>
        {time || "\u00A0\u00A0\u00A0\u00A0"}
      </span>
      <span className="m-status-brand" aria-hidden="true">
        ADWAITH<span style={{ color: "var(--os-accent, #4ade80)" }}>.OS</span>
      </span>
      <span className="m-status-icons" aria-label={online ? "Online" : "Offline"}>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke={online ? "var(--os-accent, #4ade80)" : "#f87171"}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {online ? (
            <>
              <path d="M5 12.55a11 11 0 0 1 14.08 0" />
              <path d="M1.42 9a16 16 0 0 1 21.16 0" />
              <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
              <line x1="12" y1="20" x2="12.01" y2="20" />
            </>
          ) : (
            <>
              <line x1="1" y1="1" x2="23" y2="23" />
              <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
              <line x1="12" y1="20" x2="12.01" y2="20" />
            </>
          )}
        </svg>
        <span
          className="m-status-battery"
          aria-label={battery ? `Battery ${battery.pct}%${battery.charging ? ", charging" : ""}` : "Power connected"}
          title={battery ? `${battery.pct}%` : "Web session"}
        >
          <span className="m-status-bat-shell" aria-hidden="true">
            <span
              className="m-status-bat-fill"
              style={{
                width: `${battery ? battery.pct : 100}%`,
                background: battery && battery.pct <= 20 && !battery.charging ? "#f87171" : "var(--os-accent, #4ade80)",
              }}
            />
          </span>
          {battery && <span className="m-status-bat-pct">{battery.pct}%</span>}
        </span>
      </span>
    </header>
  );
}
