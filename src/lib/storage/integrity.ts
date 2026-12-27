"use client";

import { PREF_KEYS, readPref } from "@/lib/prefs";
import { customWallpaperKey, isCustomWallpaperId } from "@/lib/settings/wallpapers";
import { readSavedSession, isValidWindowEntry } from "@/lib/session/store";
import { idbGetAll, STORES, type StoredWallpaper } from "@/lib/storage/idb";
import type { VfsNode } from "@/lib/vfs/store";

export interface IntegrityIssue {
  area: "vfs" | "wallpaper" | "session";
  message: string;
  suggestion: string;
}

export async function runIntegrityCheck(): Promise<IntegrityIssue[]> {
  const issues: IntegrityIssue[] = [];

  const [vfsNodes, wallpapers] = await Promise.all([
    idbGetAll<VfsNode>(STORES.vfs),
    idbGetAll<StoredWallpaper>(STORES.wallpapers),
  ]);

  const vfsIds = new Set(vfsNodes.map((n) => n.id));
  for (const n of vfsNodes) {
    if (n.parentId !== null && !vfsIds.has(n.parentId)) {
      issues.push({
        area: "vfs",
        message: `Orphaned item "${n.name}" points to missing parent "${n.parentId}".`,
        suggestion: "Open FILE.exe or restore from a valid backup.",
      });
    }
  }

  const activeWp = readPref(PREF_KEYS.wallpaper, "silicon");
  if (isCustomWallpaperId(activeWp)) {
    const key = customWallpaperKey(activeWp);
    if (!wallpapers.some((w) => w.id === key)) {
      issues.push({
        area: "wallpaper",
        message: `Active custom wallpaper "${key}" was not found in IndexedDB.`,
        suggestion: "Restore the default Silicon & Dusk wallpaper in Settings.",
      });
    }
  }

  const session = readSavedSession();
  if (session) {
    for (const w of session.windows) {
      const winId = (w as { id?: string }).id ?? "unknown";
      if (!isValidWindowEntry(w)) {
        issues.push({
          area: "session",
          message: `Saved window "${winId}" references an unavailable app or invalid bounds.`,
          suggestion: "Clear the saved session in Settings → Privacy/Storage.",
        });
      }
    }
  }

  return issues;
}
