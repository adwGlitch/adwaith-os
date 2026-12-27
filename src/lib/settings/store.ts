"use client";

import { useSyncExternalStore } from "react";
import { PREF_KEYS, readPref, writePref } from "@/lib/prefs";
import { DEFAULT_SETTINGS, type OsSettings } from "./types";

const STORAGE_KEY = "adwaithos:settings:v1";
const listeners = new Set<() => void>();
let cached: OsSettings | null = null;

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));
}

function isValidHex(color: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(color);
}

/** Validate and migrate partial/legacy settings safely into a complete OsSettings record. */
export function sanitizeSettings(raw: unknown): OsSettings {
  const input = (raw && typeof raw === "object" ? raw : {}) as Partial<OsSettings>;
  const legacySound = typeof window !== "undefined" ? readPref(PREF_KEYS.sound, "0") === "1" : false;

  return {
    schemaVersion: 1,
    theme: input.theme === "light" || input.theme === "system" || input.theme === "dark" ? input.theme : DEFAULT_SETTINGS.theme,
    accentColor: typeof input.accentColor === "string" && isValidHex(input.accentColor) ? input.accentColor : DEFAULT_SETTINGS.accentColor,
    windowTransparency: clamp(input.windowTransparency ?? DEFAULT_SETTINGS.windowTransparency, 0.85, 1),
    windowBlur: typeof input.windowBlur === "boolean" ? input.windowBlur : DEFAULT_SETTINGS.windowBlur,
    cornerRadius: clamp(Math.round(input.cornerRadius ?? DEFAULT_SETTINGS.cornerRadius), 0, 12),
    borderIntensity:
      input.borderIntensity === "subtle" || input.borderIntensity === "strong" || input.borderIntensity === "normal"
        ? input.borderIntensity
        : DEFAULT_SETTINGS.borderIntensity,
    wallpaperFit:
      input.wallpaperFit === "fit" || input.wallpaperFit === "stretch" || input.wallpaperFit === "center" || input.wallpaperFit === "fill"
        ? input.wallpaperFit
        : DEFAULT_SETTINGS.wallpaperFit,
    slideshowEnabled: typeof input.slideshowEnabled === "boolean" ? input.slideshowEnabled : DEFAULT_SETTINGS.slideshowEnabled,
    slideshowIntervalSec: clamp(Math.round(input.slideshowIntervalSec ?? DEFAULT_SETTINGS.slideshowIntervalSec), 10, 300),
    wallpaperCollections: Array.isArray(input.wallpaperCollections) && input.wallpaperCollections.length > 0
      ? [...new Set(input.wallpaperCollections.filter((x): x is string => typeof x === "string" && x.trim().length > 0))]
      : DEFAULT_SETTINGS.wallpaperCollections,
    showDesktopLabels: typeof input.showDesktopLabels === "boolean" ? input.showDesktopLabels : DEFAULT_SETTINGS.showDesktopLabels,
    gridSpacing:
      input.gridSpacing === "compact" || input.gridSpacing === "spacious" || input.gridSpacing === "normal"
        ? input.gridSpacing
        : DEFAULT_SETTINGS.gridSpacing,
    taskbarPosition: input.taskbarPosition === "top" ? "top" : "bottom",
    taskbarSize:
      input.taskbarSize === "compact" || input.taskbarSize === "large" || input.taskbarSize === "normal"
        ? input.taskbarSize
        : DEFAULT_SETTINGS.taskbarSize,
    taskbarAutoHide: typeof input.taskbarAutoHide === "boolean" ? input.taskbarAutoHide : DEFAULT_SETTINGS.taskbarAutoHide,
    pinnedApps: Array.isArray(input.pinnedApps)
      ? input.pinnedApps.filter((x): x is string => typeof x === "string")
      : DEFAULT_SETTINGS.pinnedApps,
    showTaskbarSearch: typeof input.showTaskbarSearch === "boolean" ? input.showTaskbarSearch : DEFAULT_SETTINGS.showTaskbarSearch,
    showTaskbarClock: typeof input.showTaskbarClock === "boolean" ? input.showTaskbarClock : DEFAULT_SETTINGS.showTaskbarClock,
    showNotificationBadge:
      typeof input.showNotificationBadge === "boolean" ? input.showNotificationBadge : DEFAULT_SETTINGS.showNotificationBadge,
    uiScale: clamp(input.uiScale ?? DEFAULT_SETTINGS.uiScale, 0.9, 1.2),
    fontSizeScale: clamp(input.fontSizeScale ?? DEFAULT_SETTINGS.fontSizeScale, 0.9, 1.25),
    animationIntensity:
      input.animationIntensity === "subtle" || input.animationIntensity === "none" || input.animationIntensity === "full"
        ? input.animationIntensity
        : DEFAULT_SETTINGS.animationIntensity,
    masterVolume: clamp(Math.round(input.masterVolume ?? DEFAULT_SETTINGS.masterVolume), 0, 100),
    startupSound: typeof input.startupSound === "boolean" ? input.startupSound : legacySound,
    notificationSound: typeof input.notificationSound === "boolean" ? input.notificationSound : DEFAULT_SETTINGS.notificationSound,
    appSounds: input.appSounds && typeof input.appSounds === "object" ? input.appSounds : {},
    notificationsEnabled:
      typeof input.notificationsEnabled === "boolean" ? input.notificationsEnabled : DEFAULT_SETTINGS.notificationsEnabled,
    dnd: typeof input.dnd === "boolean" ? input.dnd : DEFAULT_SETTINGS.dnd,
    notificationPreviews:
      typeof input.notificationPreviews === "boolean" ? input.notificationPreviews : DEFAULT_SETTINGS.notificationPreviews,
    mutedNotificationApps: Array.isArray(input.mutedNotificationApps)
      ? input.mutedNotificationApps.filter((x): x is string => typeof x === "string")
      : [],
    reducedMotion: typeof input.reducedMotion === "boolean" ? input.reducedMotion : DEFAULT_SETTINGS.reducedMotion,
    highContrast: typeof input.highContrast === "boolean" ? input.highContrast : DEFAULT_SETTINGS.highContrast,
    strongFocusRings: typeof input.strongFocusRings === "boolean" ? input.strongFocusRings : DEFAULT_SETTINGS.strongFocusRings,
    restorePreviousSession:
      typeof input.restorePreviousSession === "boolean"
        ? input.restorePreviousSession
        : DEFAULT_SETTINGS.restorePreviousSession,
  };
}

export function readSettings(): OsSettings {
  if (cached) return cached;
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cached = sanitizeSettings({});
      return cached;
    }
    cached = sanitizeSettings(JSON.parse(raw));
    return cached;
  } catch {
    cached = DEFAULT_SETTINGS;
    return cached;
  }
}

function emit() {
  listeners.forEach((l) => l());
}

export function writeSettings(next: OsSettings): OsSettings {
  const clean = sanitizeSettings(next);
  cached = clean;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
      /* storage unavailable — keep in-memory */
    }
  }
  emit();
  return clean;
}

export function updateSettings(patch: Partial<OsSettings>): OsSettings {
  return writeSettings({ ...readSettings(), ...patch });
}

export function resetSettings(): OsSettings {
  cached = DEFAULT_SETTINGS;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }
  // Reset synchronized legacy M1 prefs cleanly to defaults
  writePref(PREF_KEYS.wallpaper, "silicon");
  writePref(PREF_KEYS.crt, "on");
  writePref(PREF_KEYS.sound, "0");
  writePref(PREF_KEYS.tips, "1");
  writePref(PREF_KEYS.desktopIconSize, "md");
  emit();
  return DEFAULT_SETTINGS;
}

export function exportSettingsJson(): string {
  const payload = {
    format: "adwaith-os-settings",
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: readSettings(),
    legacy: {
      wallpaper: readPref(PREF_KEYS.wallpaper, "silicon"),
      crt: readPref(PREF_KEYS.crt, "on"),
      sound: readPref(PREF_KEYS.sound, "0"),
      tips: readPref(PREF_KEYS.tips, "1"),
      desktopIconSize: readPref(PREF_KEYS.desktopIconSize, "md"),
    },
  };
  return JSON.stringify(payload, null, 2);
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cached = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useSettings(): [OsSettings, (patch: Partial<OsSettings>) => void] {
  const s = useSyncExternalStore(subscribe, readSettings, () => DEFAULT_SETTINGS);
  return [s, (patch) => void updateSettings(patch)];
}

export function __resetSettingsCacheForTests(): void {
  cached = null;
}
