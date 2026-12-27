"use client";

import buildInfo from "@/data/build-info.json";
import { PREF_KEYS, readPref, writePref } from "@/lib/prefs";
import { readSettings, writeSettings } from "@/lib/settings/store";
import type { OsSettings } from "@/lib/settings/types";
import { readSavedSession, SESSION_STORAGE_KEY, type SavedSession } from "@/lib/session/store";
import { idbClear, idbGetAll, idbPut, STORES, type StoredWallpaper } from "@/lib/storage/idb";
import type { VfsNode } from "@/lib/vfs/store";
import type { NoteRecord } from "@/components/apps/NotesApp";
import type { GameSaveRecord } from "@/lib/games/store";

export const BACKUP_FORMAT = "adwaith-os-backup";
export const BACKUP_VERSION = 1;
export const CALENDAR_KEY = "adwaithos:calendar:v1";
export const PROJECT_NOTES_KEY = "adwaithos:projectNotes:v1";

export type BackupCategory =
  | "settings"
  | "desktop"
  | "session"
  | "notes"
  | "calendar"
  | "games"
  | "projectNotes"
  | "vfs"
  | "wallpapers";

export interface SerializedWallpaper {
  id: string;
  name: string;
  category: string;
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  createdAt: number;
  base64: string;
}

export interface BackupEnvelope {
  format: typeof BACKUP_FORMAT;
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  buildCommit: string;
  categories: BackupCategory[];
  settings?: OsSettings;
  desktop?: {
    wallpaper: string;
    crt: string;
    sound: string;
    tips: string;
    iconSize: string;
    positions: string;
    shortcuts: string;
  };
  session?: SavedSession | null;
  notes?: NoteRecord[];
  calendar?: unknown[];
  games?: GameSaveRecord[];
  projectNotes?: Record<string, string>;
  vfs?: Array<Omit<VfsNode, "blob">>;
  wallpapers?: SerializedWallpaper[];
}

export interface BackupValidationResult {
  valid: boolean;
  errors: string[];
  envelope?: BackupEnvelope;
  counts: Record<string, number>;
}

async function blobToBase64(blob: Blob): Promise<string> {
  const buf = await blob.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function base64ToBlob(b64: string, mimeType: string): Blob {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mimeType || "application/octet-stream" });
}

export async function createBackup(
  categories: BackupCategory[] = ["settings", "desktop", "session", "notes", "calendar", "games", "projectNotes", "vfs", "wallpapers"],
): Promise<BackupEnvelope> {
  const set = new Set(categories);
  const env: BackupEnvelope = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    buildCommit: buildInfo.commit,
    categories,
  };

  if (set.has("settings")) env.settings = readSettings();
  if (set.has("desktop")) {
    env.desktop = {
      wallpaper: readPref(PREF_KEYS.wallpaper, "silicon"),
      crt: readPref(PREF_KEYS.crt, "on"),
      sound: readPref(PREF_KEYS.sound, "0"),
      tips: readPref(PREF_KEYS.tips, "1"),
      iconSize: readPref(PREF_KEYS.desktopIconSize, "md"),
      positions: readPref(PREF_KEYS.desktopPositions, "{}"),
      shortcuts: readPref(PREF_KEYS.desktopShortcuts, "[]"),
    };
  }
  if (set.has("session")) env.session = readSavedSession();
  if (set.has("notes")) env.notes = await idbGetAll<NoteRecord>(STORES.notes);
  if (set.has("games")) env.games = await idbGetAll<GameSaveRecord>(STORES.games);
  if (set.has("vfs")) {
    const rows = await idbGetAll<VfsNode>(STORES.vfs);
    env.vfs = rows.map(({ blob: _b, ...rest }) => {
      void _b;
      return rest;
    });
  }
  if (set.has("calendar") && typeof window !== "undefined") {
    try {
      env.calendar = JSON.parse(window.localStorage.getItem(CALENDAR_KEY) ?? "[]") as unknown[];
    } catch {
      env.calendar = [];
    }
  }
  if (set.has("projectNotes") && typeof window !== "undefined") {
    try {
      env.projectNotes = JSON.parse(window.localStorage.getItem(PROJECT_NOTES_KEY) ?? "{}") as Record<string, string>;
    } catch {
      env.projectNotes = {};
    }
  }
  if (set.has("wallpapers")) {
    const wps = await idbGetAll<StoredWallpaper>(STORES.wallpapers);
    const serialized: SerializedWallpaper[] = [];
    for (const w of wps) {
      if (!w.blob) continue;
      serialized.push({
        id: w.id,
        name: w.name,
        category: w.category,
        mimeType: w.mimeType,
        size: w.size,
        width: w.width,
        height: w.height,
        createdAt: w.createdAt,
        base64: await blobToBase64(w.blob),
      });
    }
    env.wallpapers = serialized;
  }

  return env;
}

function isValidBase64(b64: string): boolean {
  if (typeof b64 !== "string" || b64.length === 0) return false;
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(b64) || b64.length % 4 !== 0) return false;
  try {
    atob(b64);
    return true;
  } catch {
    return false;
  }
}

function checkUniqueIds(list: unknown[], key: string, label: string, errors: string[]): void {
  const seen = new Set<string>();
  for (const item of list) {
    if (!item || typeof item !== "object") {
      errors.push(`Invalid record in ${label}.`);
      return;
    }
    const id = (item as Record<string, unknown>)[key];
    if (typeof id !== "string" || !id.trim()) {
      errors.push(`Missing "${key}" identifier in ${label}.`);
      return;
    }
    if (seen.has(id)) {
      errors.push(`Duplicate ${key} "${id}" found in ${label}.`);
      return;
    }
    seen.add(id);
  }
}

function safeParseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function validateBackupJson(rawText: string): BackupValidationResult {
  const errors: string[] = [];
  const counts: Record<string, number> = {};
  let parsed: unknown;

  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { valid: false, errors: ["File is not valid JSON."], counts };
  }

  if (!parsed || typeof parsed !== "object") {
    return { valid: false, errors: ["Backup root must be a JSON object."], counts };
  }

  const env = parsed as Partial<BackupEnvelope>;
  if (env.format !== BACKUP_FORMAT) errors.push(`Unsupported format "${String(env.format)}". Expected "${BACKUP_FORMAT}".`);
  if (env.version !== BACKUP_VERSION) errors.push(`Unsupported backup version "${String(env.version)}".`);
  if (!Array.isArray(env.categories)) errors.push("Missing categories list.");

  if (env.notes !== undefined) {
    if (!Array.isArray(env.notes)) errors.push("Invalid notes section.");
    else {
      checkUniqueIds(env.notes, "id", "notes", errors);
      counts.notes = env.notes.length;
    }
  }
  if (env.vfs !== undefined) {
    if (!Array.isArray(env.vfs)) errors.push("Invalid VFS section.");
    else {
      checkUniqueIds(env.vfs, "id", "vfs", errors);
      counts.vfs = env.vfs.length;
    }
  }
  if (env.games !== undefined) {
    if (!Array.isArray(env.games)) errors.push("Invalid games section.");
    else {
      checkUniqueIds(env.games, "gameId", "games", errors);
      counts.games = env.games.length;
    }
  }
  if (env.calendar !== undefined) {
    if (!Array.isArray(env.calendar)) errors.push("Invalid calendar section.");
    else {
      checkUniqueIds(env.calendar, "id", "calendar", errors);
      counts.calendar = env.calendar.length;
    }
  }
  if (env.wallpapers !== undefined) {
    if (!Array.isArray(env.wallpapers)) errors.push("Invalid wallpapers section.");
    else {
      checkUniqueIds(env.wallpapers, "id", "wallpapers", errors);
      for (const w of env.wallpapers) {
        if (!w || typeof w !== "object" || !isValidBase64((w as SerializedWallpaper).base64)) {
          errors.push("Corrupted or invalid Base64 image data in wallpapers section.");
          break;
        }
      }
      counts.wallpapers = env.wallpapers.length;
    }
  }
  if (env.projectNotes !== undefined && typeof env.projectNotes === "object" && env.projectNotes) {
    counts.projectNotes = Object.keys(env.projectNotes).length;
  }

  return {
    valid: errors.length === 0,
    errors,
    envelope: errors.length === 0 ? (env as BackupEnvelope) : undefined,
    counts,
  };
}

export async function restoreBackup(
  env: BackupEnvelope,
  mode: "merge" | "replace",
  selected: BackupCategory[] = env.categories,
): Promise<void> {
  const allow = new Set(selected);

  if (allow.has("settings") && env.settings) writeSettings(env.settings);

  if (allow.has("desktop") && env.desktop) {
    writePref(PREF_KEYS.wallpaper, env.desktop.wallpaper);
    writePref(PREF_KEYS.crt, env.desktop.crt);
    writePref(PREF_KEYS.sound, env.desktop.sound);
    writePref(PREF_KEYS.tips, env.desktop.tips);
    writePref(PREF_KEYS.desktopIconSize, env.desktop.iconSize);
    writePref(PREF_KEYS.desktopPositions, env.desktop.positions);
    writePref(PREF_KEYS.desktopShortcuts, env.desktop.shortcuts);
  }

  if (allow.has("session") && typeof window !== "undefined") {
    if (env.session) window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(env.session));
    else if (mode === "replace") window.localStorage.removeItem(SESSION_STORAGE_KEY);
  }

  if (allow.has("calendar") && env.calendar && typeof window !== "undefined") {
    if (mode === "replace") {
      window.localStorage.setItem(CALENDAR_KEY, JSON.stringify(env.calendar));
    } else {
      const existing = safeParseJson<Array<{ id?: string }>>(window.localStorage.getItem(CALENDAR_KEY), []);
      const map = new Map(existing.map((e) => [e.id, e]));
      for (const e of env.calendar as Array<{ id?: string }>) map.set(e.id, e);
      window.localStorage.setItem(CALENDAR_KEY, JSON.stringify([...map.values()]));
    }
  }

  if (allow.has("projectNotes") && env.projectNotes && typeof window !== "undefined") {
    const existing =
      mode === "replace"
        ? {}
        : safeParseJson<Record<string, string>>(window.localStorage.getItem(PROJECT_NOTES_KEY), {});
    window.localStorage.setItem(PROJECT_NOTES_KEY, JSON.stringify({ ...existing, ...env.projectNotes }));
  }

  if (allow.has("notes") && env.notes) {
    if (mode === "replace") await idbClear(STORES.notes);
    for (const n of env.notes) await idbPut(STORES.notes, n);
  }

  if (allow.has("games") && env.games) {
    if (mode === "replace") await idbClear(STORES.games);
    for (const g of env.games) await idbPut(STORES.games, g);
  }

  if (allow.has("vfs") && env.vfs) {
    if (mode === "replace") await idbClear(STORES.vfs);
    for (const v of env.vfs) await idbPut(STORES.vfs, v);
  }

  if (allow.has("wallpapers") && env.wallpapers) {
    if (mode === "replace") await idbClear(STORES.wallpapers);
    for (const w of env.wallpapers) {
      const blob = base64ToBlob(w.base64, w.mimeType);
      await idbPut<StoredWallpaper>(STORES.wallpapers, {
        id: w.id,
        name: w.name,
        category: w.category,
        mimeType: w.mimeType,
        size: blob.size,
        width: w.width,
        height: w.height,
        createdAt: w.createdAt,
        blob,
      });
    }
  }
}
