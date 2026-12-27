"use client";

import { useEffect, useState } from "react";
import { profile } from "@/data/profile";
import { Wallpaper } from "./Wallpaper";

/**
 * Convenience lock screen overlay (client-side only — not a security/authentication boundary).
 */
export function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 10_000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onUnlock();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("keydown", onKey);
    };
  }, [onUnlock]);

  return (
    <section
      role="dialog"
      aria-label="ADWAITH.OS Lock Screen"
      onClick={onUnlock}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 18000,
        display: "grid",
        placeItems: "center",
        color: "#eef2f8",
        cursor: "pointer",
      }}
    >
      <Wallpaper />
      <div
        style={{
          position: "relative",
          zIndex: 1,
          textAlign: "center",
          padding: "28px 36px",
          borderRadius: 10,
          background: "rgba(10, 14, 20, 0.72)",
          backdropFilter: "blur(8px)",
          border: "1px solid rgba(125, 211, 166, 0.35)",
        }}
      >
        <div
          style={{ fontFamily: "var(--font-mono)", fontSize: "clamp(36px, 8vw, 56px)", fontWeight: 600, lineHeight: 1 }}
          suppressHydrationWarning
        >
          {now ? now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "--:--"}
        </div>
        <p className="m-0 mt-2 text-[14px]" style={{ color: "#cbd5e1" }} suppressHydrationWarning>
          {now ? now.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : ""}
        </p>
        <p className="m-0 mt-4 text-[13px]" style={{ color: "var(--os-accent, #4ade80)" }}>
          {profile.displayName} · Click or press Enter to unlock
        </p>
        <p className="m-0 mt-1 text-[11px]" style={{ color: "#94a3b8" }}>
          Convenience lock screen (browser UI overlay)
        </p>
      </div>
    </section>
  );
}
