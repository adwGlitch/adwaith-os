"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PREF_KEYS, usePref } from "@/lib/prefs";
import { playSound } from "@/lib/sound";
import { osName, osVersion } from "@/lib/site";
import type { PowerAction, PowerPhase } from "@/lib/power/state-machine";

const subscribeReduce = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

interface BootScreenProps {
  phase: Extract<PowerPhase, "POST" | "KERNEL_LOADING" | "DESKTOP_STARTING">;
  projectCount: number;
  onAdvance: (action: PowerAction) => void;
}

const POST_STEP_MS = 180;
const KERNEL_STEP_MS = 210;

/**
 * Screens 2 & 3 — Simulated BIOS/POST sequence, Kernel & Desktop service loading bar,
 * ADWAITH.OS logo reveal, and WELCOME TO ADWAITH.OS desktop startup handoff.
 */
export function BootScreen({ phase, projectCount, onAdvance }: BootScreenProps) {
  const postLines = [
    `${osName} BIOS v${osVersion}`,
    "POST: Verifying virtual workstation memory map... OK",
    "POST: Initializing display adapter & retro window chrome... OK",
    "POST: Detecting input peripherals (Keyboard / Pointer)... OK",
    "POST: Loading @adwGlitch system manifest... OK",
  ];

  const kernelLines = [
    "KERNEL: Booting ADWAITH.OS microkernel runtime... OK",
    "SERVICE: Mounting Embedded & IoT modules (ESP32 / Arduino / UAV)... OK",
    "SERVICE: Loading AI/ML, Computer Vision & DSP toolchains... OK",
    `SERVICE: Indexing ${projectCount} projects in PROJECTS.exe... OK`,
    "DESKTOP: Starting Window Manager, Start Menu & Taskbar... OK",
  ];

  const [postCount, setPostCount] = useState(1);
  const [kernelCount, setKernelCount] = useState(0);
  const [sound, setSound] = usePref(PREF_KEYS.sound, "0");

  const reduce = useSyncExternalStore(
    subscribeReduce,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

  const onAdvanceRef = useRef(onAdvance);
  useEffect(() => {
    onAdvanceRef.current = onAdvance;
  });

  // Drive sequential stage transitions cleanly from the current power phase
  useEffect(() => {
    if (phase === "POST") {
      if (reduce) {
        const t = window.setTimeout(() => {
          setPostCount(postLines.length);
          onAdvanceRef.current({ type: "POST_DONE" });
        }, 160);
        return () => window.clearTimeout(t);
      }
      const timers: number[] = [];
      for (let i = 1; i < postLines.length; i++) {
        timers.push(window.setTimeout(() => setPostCount(i + 1), i * POST_STEP_MS));
      }
      const doneT = window.setTimeout(
        () => onAdvanceRef.current({ type: "POST_DONE" }),
        postLines.length * POST_STEP_MS + 220,
      );
      return () => {
        timers.forEach(window.clearTimeout);
        window.clearTimeout(doneT);
      };
    }

    if (phase === "KERNEL_LOADING") {
      playSound("boot");
      if (reduce) {
        const t = window.setTimeout(() => {
          setKernelCount(kernelLines.length);
          onAdvanceRef.current({ type: "KERNEL_DONE" });
        }, 180);
        return () => window.clearTimeout(t);
      }
      const timers: number[] = [];
      for (let i = 0; i < kernelLines.length; i++) {
        timers.push(window.setTimeout(() => setKernelCount(i + 1), (i + 1) * KERNEL_STEP_MS));
      }
      const doneT = window.setTimeout(
        () => onAdvanceRef.current({ type: "KERNEL_DONE" }),
        kernelLines.length * KERNEL_STEP_MS + 340,
      );
      return () => {
        timers.forEach(window.clearTimeout);
        window.clearTimeout(doneT);
      };
    }

    if (phase === "DESKTOP_STARTING") {
      const doneT = window.setTimeout(
        () => onAdvanceRef.current({ type: "STARTUP_DONE" }),
        reduce ? 120 : 620,
      );
      return () => window.clearTimeout(doneT);
    }
  }, [kernelLines.length, phase, postLines.length, reduce]);

  // Allow keyboard Enter / Space / Escape skip once active boot is underway
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
        e.preventDefault();
        onAdvanceRef.current({ type: "SKIP_BOOT" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = sound === "1" ? "0" : "1";
    setSound(next);
    if (next === "1") playSound("boot", true);
  };

  const skip = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAdvanceRef.current({ type: "SKIP_BOOT" });
  };

  const shownPost = reduce ? postLines.length : phase === "POST" ? postCount : postLines.length;
  const shownKernel = reduce
    ? kernelLines.length
    : phase === "POST"
      ? 0
      : phase === "KERNEL_LOADING"
        ? kernelCount
        : kernelLines.length;

  const pct =
    phase === "POST"
      ? Math.round((shownPost / postLines.length) * 35)
      : phase === "KERNEL_LOADING"
        ? 35 + Math.round((shownKernel / kernelLines.length) * 65)
        : 100;

  return (
    <section
      className="boot-screen boot-fade-in"
      data-phase={phase}
      role="status"
      aria-label={phase === "DESKTOP_STARTING" ? `Welcome to ${osName}` : `Starting ${osName}`}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 20000,
        background: phase === "DESKTOP_STARTING" ? "radial-gradient(circle at 50% 45%, #182a42 0%, #0b1420 75%)" : "#0b1420",
        color: "#7dd3a6",
        fontFamily: "var(--font-mono)",
        fontSize: "clamp(12px, 2.3vw, 14px)",
        lineHeight: 1.65,
        display: "grid",
        placeItems: "center",
        padding: 24,
      }}
    >
      {phase === "DESKTOP_STARTING" ? (
        <div
          className="boot-fade-in"
          style={{
            width: "min(560px, 100%)",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
          }}
        >
          <p
            style={{
              margin: 0,
              fontFamily: "var(--font-pixel)",
              fontSize: "clamp(38px, 9vw, 60px)",
              letterSpacing: "0.1em",
              color: "#eef4fb",
              lineHeight: 1,
            }}
          >
            ADWAITH<span style={{ color: "#7dd3a6" }}>.OS</span>
          </p>
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-pixel)",
              fontSize: "clamp(20px, 4.5vw, 28px)",
              letterSpacing: "0.12em",
              color: "#f7dc88",
              fontWeight: 400,
            }}
          >
            WELCOME TO ADWAITH.OS
          </h1>
          <p style={{ margin: 0, color: "#9cb5cf", fontSize: "13.5px" }}>
            Desktop services ready · Initializing personal workspace…
          </p>
          <div
            className="progress"
            aria-hidden="true"
            style={{
              width: "min(360px, 100%)",
              marginTop: 6,
              background: "#132236",
              boxShadow: "inset 0 0 0 1px #2f4969",
            }}
          >
            <div
              style={{
                width: "100%",
                background: "repeating-linear-gradient(90deg, #7dd3a6 0 10px, transparent 10px 12px)",
              }}
            />
          </div>
        </div>
      ) : (
        <div style={{ width: "min(680px, 100%)" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "baseline",
              justifyContent: "space-between",
              gap: 10,
              marginBottom: 8,
            }}
          >
            <p
              style={{
                margin: 0,
                fontFamily: "var(--font-pixel)",
                fontSize: "clamp(30px, 7.5vw, 48px)",
                letterSpacing: "0.1em",
                color: phase === "KERNEL_LOADING" ? "#eef4fb" : "#a8bad0",
                lineHeight: 1,
                transition: "color 320ms ease",
              }}
            >
              ADWAITH<span style={{ color: "#7dd3a6" }}>.OS</span>
            </p>
            <span style={{ color: "#96b3d1", fontSize: "12px" }}>
              STAGE: {phase === "POST" ? "BIOS / POST" : "KERNEL & SERVICES"}
            </span>
          </div>

          <p style={{ margin: "0 0 16px", color: "#96b3d1", fontSize: "0.86em" }}>
            Adwaith Krishna S · Electronics · AI/ML · Embedded Systems · Robotics
          </p>

          <div
            aria-hidden="true"
            style={{
              minHeight: 245,
              padding: "12px 14px",
              background: "rgba(9, 16, 28, 0.72)",
              border: "1px solid #243852",
              overflowX: "auto",
              overflowWrap: "anywhere",
            }}
          >
            {postLines.slice(0, shownPost).map((l, i) => (
              <div key={`p-${i}`} style={{ opacity: phase === "POST" && i === shownPost - 1 ? 1 : 0.74 }}>
                {i > 0 ? "> " : ""}
                {l}
                {phase === "POST" && i === shownPost - 1 ? <span className="caret" style={{ marginLeft: 5 }} /> : null}
              </div>
            ))}

            {shownKernel > 0 && (
              <div style={{ marginTop: 8, borderTop: "1px dashed #243852", paddingTop: 8 }}>
                {kernelLines.slice(0, shownKernel).map((l, i) => (
                  <div key={`k-${i}`} style={{ color: "#dce7f7", opacity: i === shownKernel - 1 ? 1 : 0.85 }}>
                    {"> "}
                    {l}
                    {phase === "KERNEL_LOADING" && i === shownKernel - 1 ? (
                      <span className="caret" style={{ marginLeft: 5 }} />
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ marginTop: 18 }}>
            <div
              className="progress"
              aria-hidden="true"
              style={{ background: "#142236", boxShadow: "inset 0 0 0 1px #2f4969" }}
            >
              <div
                style={{
                  width: `${pct}%`,
                  transition: reduce ? "none" : "width 240ms ease-out",
                  background: "repeating-linear-gradient(90deg, #4b7eb8 0 10px, transparent 10px 12px)",
                }}
              />
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 14,
                gap: 10,
              }}
            >
              <span style={{ color: "#96b3d1", fontSize: "0.85em" }}>
                Initializing system ({pct}%) · Press Enter to skip
              </span>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={toggleSound}
                  aria-pressed={sound === "1"}
                >
                  {sound === "1" ? "Sound: On" : "Sound: Muted"}
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={skip}
                >
                  Skip Boot ⏎
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
