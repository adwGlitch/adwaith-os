"use client";

import { PREF_KEYS, usePref } from "@/lib/prefs";
import { playSound } from "@/lib/sound";
import type { PowerPhase } from "@/lib/power/state-machine";

interface PowerOffScreenProps {
  phase: Extract<PowerPhase, "POWERED_OFF" | "POWERING_ON">;
  onPowerOn: () => void;
}

/**
 * Screen 1 — Hardware Powered-Off Entry + Screen 2 initial power-button detent & CRT wake effect.
 * Pure black / dark graphite finish with an interactive green power switch and optional startup sound toggle.
 */
export function PowerOffScreen({ phase, onPowerOn }: PowerOffScreenProps) {
  const [sound, setSound] = usePref(PREF_KEYS.sound, "0");
  const powering = phase === "POWERING_ON";

  const toggleSound = () => {
    const next = sound === "1" ? "0" : "1";
    setSound(next);
    if (next === "1") playSound("click", true);
  };

  return (
    <section
      className="power-off-screen"
      data-phase={phase}
      aria-label="ADWAITH.OS power standby"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 20000,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "clamp(20px, 4vw, 40px)",
        background: "radial-gradient(circle at 50% 42%, #141923 0%, #0b0e14 54%, #050608 100%)",
        color: "#eef2f8",
        overflow: "auto",
      }}
    >
      {/* Top minimal workstation badge */}
      <p
        style={{
          margin: 0,
          fontFamily: "var(--font-mono)",
          fontSize: "clamp(10.5px, 2vw, 12px)",
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: "#9aa6b8",
          textAlign: "center",
        }}
      >
        ADWAITH KRISHNA S · PERSONAL ENGINEERING WORKSTATION
      </p>

      {/* Center chassis console */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          maxWidth: 460,
          width: "100%",
          gap: 18,
          margin: "auto 0",
        }}
      >
        {/* Centered ADWAITH.OS logo */}
        <div
          style={{
            fontFamily: "var(--font-pixel)",
            fontSize: "clamp(36px, 9vw, 56px)",
            lineHeight: 1,
            letterSpacing: "0.1em",
            color: "#eef2f8",
          }}
        >
          ADWAITH<span style={{ color: "#4ade80" }}>.OS</span>
        </div>

        {/* Interactive circular green power button */}
        <div style={{ margin: "10px 0 4px" }}>
          <button
            type="button"
            onClick={onPowerOn}
            disabled={powering}
            aria-label="Power on ADWAITH.OS"
            className={`power-btn ${powering ? "is-pressing" : ""}`}
          >
            <svg
              width="38"
              height="38"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#4ade80"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 2v8" />
              <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
            </svg>
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-mono)",
              fontSize: "clamp(15px, 3vw, 19px)",
              fontWeight: 600,
              letterSpacing: "0.16em",
              color: "#eef2f8",
            }}
          >
            {powering ? "POWERING ON..." : "SYSTEM POWERED OFF"}
          </h1>
          <p
            style={{
              margin: 0,
              fontFamily: "var(--font-body)",
              fontSize: "14.5px",
              color: "#b6c2d4",
            }}
          >
            {powering ? "Energizing display and starting POST check..." : "Press the power button to start ADWAITH.OS"}
          </p>
        </div>

        {/* Optional startup sound toggle (muted by default) */}
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={sound === "1"}
          style={{
            marginTop: 6,
            padding: "7px 14px",
            borderRadius: 999,
            border: "1px solid #2b3547",
            background: "#141a24",
            color: sound === "1" ? "#7dd3a6" : "#dce6f5",
            fontFamily: "var(--font-mono)",
            fontSize: "12px",
            letterSpacing: "0.04em",
            cursor: "pointer",
          }}
        >
          {sound === "1" ? "Startup Sound: On" : "Startup Sound: Muted"}
        </button>
      </div>

      {/* Footer */}
      <footer
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontFamily: "var(--font-mono)",
          fontSize: "12px",
          letterSpacing: "0.12em",
          color: "#8f9bb0",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: powering ? "#4ade80" : "#8a5c28",
            boxShadow: powering ? "0 0 8px #4ade80" : "none",
          }}
        />
        <span>ADWAITH.OS | BUILD 2026</span>
      </footer>

      {powering && <div className="crt-wake-flash" aria-hidden="true" />}
    </section>
  );
}
