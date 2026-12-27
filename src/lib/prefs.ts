"use client";

import { useSyncExternalStore } from "react";

/**
 * Tiny localStorage-backed preference store. Every read/write is guarded so
 * storage restrictions (e.g. private browsing) fall back cleanly to in-memory defaults.
 */
const PREFIX = "adwaithos:";
const listeners = new Set<() => void>();

export const PREF_KEYS = {
  booted: "booted", // legacy key kept cleanly; session power lives in sessionStorage
  sound: "sound", // "1" | "0" (muted by default until user enables or unmutes)
  crt: "crt", // "on" | "off" (subtle retro scanlines, default on)
  tips: "tips", // "1" | "0" (occasional desktop notifications, default on)
  wallpaper: "wallpaper", // "silicon" | "slate" | "schematic" | "horizon"
  snakeBest: "snakeBest", // numeric string high score for CHIP_SNAKE.exe
  recentApps: "recentApps", // JSON string array of recently opened app ids
  desktopIconSize: "desktopIconSize", // "sm" | "md" | "lg"
  desktopPositions: "desktopPositions", // JSON map of appId -> { col, row }
  desktopShortcuts: "desktopShortcuts", // JSON array of user-created desktop folders/shortcuts
} as const;

export const SESSION_POWER_KEY = "adwaithos:power";

export function isPageReload(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const nav = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (nav) return nav.type === "reload";
  } catch {
    /* ignore */
  }
  return false;
}

export function isSessionPoweredOn(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(SESSION_POWER_KEY) === "running";
  } catch {
    return false;
  }
}

export function setSessionPoweredOn(on: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (on) window.sessionStorage.setItem(SESSION_POWER_KEY, "running");
    else window.sessionStorage.removeItem(SESSION_POWER_KEY);
  } catch {
    /* storage unavailable */
  }
  try {
    if (on) document.documentElement.dataset.power = "running";
    else delete document.documentElement.dataset.power;
  } catch {
    /* ignore */
  }
}

type PrefKey = (typeof PREF_KEYS)[keyof typeof PREF_KEYS];

export function readPref(key: PrefKey, fallback: string): string {
  try {
    return window.localStorage.getItem(PREFIX + key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writePref(key: PrefKey, value: string): void {
  try {
    window.localStorage.setItem(PREFIX + key, value);
  } catch {
    /* storage unavailable — keep going with in-memory defaults */
  }
  memory.set(key, value);
  listeners.forEach((l) => l());
}

const memory = new Map<string, string>();

function snapshot(key: PrefKey, fallback: string): string {
  return memory.get(key) ?? readPref(key, fallback);
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key?.startsWith(PREFIX)) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function usePref(key: PrefKey, fallback: string): [string, (v: string) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => snapshot(key, fallback),
    () => fallback,
  );
  return [value, (v: string) => writePref(key, v)];
}

export const isSoundOn = () => snapshot(PREF_KEYS.sound, "0") === "1";
