"use client";

import { appById, HIDDEN_APP_IDS } from "@/lib/apps-meta";
import type { WinState } from "@/lib/wm/types";

export const SESSION_STORAGE_KEY = "adwaithos:session:v1";

export interface SavedWindowEntry {
  id: string;
  appId: string;
  title: string;
  icon: string;
  rect: { x: number; y: number; w: number; h: number };
  minimized: boolean;
  maximized: boolean;
  props?: Record<string, unknown>;
}

export interface SavedSession {
  schemaVersion: 1;
  savedAt: number;
  windows: SavedWindowEntry[];
}

export function isValidWindowEntry(raw: unknown): raw is SavedWindowEntry {
  if (!raw || typeof raw !== "object") return false;
  const w = raw as Partial<SavedWindowEntry>;
  if (typeof w.id !== "string" || typeof w.appId !== "string") return false;
  if (!w.id.startsWith("project:")) {
    if (!appById(w.appId) || HIDDEN_APP_IDS.has(w.appId)) return false;
  }
  if (!w.rect || typeof w.rect.x !== "number" || typeof w.rect.y !== "number" || typeof w.rect.w !== "number" || typeof w.rect.h !== "number") {
    return false;
  }
  return w.rect.w >= 200 && w.rect.h >= 140;
}

export function saveSessionFromWindows(windows: Record<string, WinState>): SavedSession {
  const list = Object.values(windows)
    .filter((w) => w.id.startsWith("project:") || (appById(w.appId) && !HIDDEN_APP_IDS.has(w.appId)))
    .sort((a, b) => a.openedAt - b.openedAt)
    .map<SavedWindowEntry>((w) => ({
      id: w.id,
      appId: w.appId,
      title: w.title,
      icon: w.icon,
      rect: { x: Math.round(w.rect.x), y: Math.round(w.rect.y), w: Math.round(w.rect.w), h: Math.round(w.rect.h) },
      minimized: Boolean(w.minimized),
      maximized: Boolean(w.maximized),
      props: w.props,
    }));

  const session: SavedSession = {
    schemaVersion: 1,
    savedAt: Date.now(),
    windows: list,
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      /* ignore storage errors */
    }
  }
  return session;
}

export function readSavedSession(): SavedSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedSession>;
    if (parsed.schemaVersion !== 1 || !Array.isArray(parsed.windows)) return null;
    const valid = parsed.windows.filter(isValidWindowEntry);
    const seen = new Set<string>();
    const deduped = valid.filter((w) => {
      if (seen.has(w.id)) return false;
      seen.add(w.id);
      return true;
    });
    return {
      schemaVersion: 1,
      savedAt: typeof parsed.savedAt === "number" ? parsed.savedAt : Date.now(),
      windows: deduped,
    };
  } catch {
    return null;
  }
}

export function clearSavedSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
