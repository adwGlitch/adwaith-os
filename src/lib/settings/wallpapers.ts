"use client";

import { idbClear, idbDelete, idbGet, idbGetAll, idbPut, STORES, type StoredWallpaper } from "@/lib/storage/idb";
import { PREF_KEYS, readPref, writePref } from "@/lib/prefs";

export const ALLOWED_WALLPAPER_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

export const MAX_WALLPAPER_BYTES = 8 * 1024 * 1024; // 8 MB

export const CUSTOM_PREFIX = "custom:";

export interface BuiltinWallpaperMeta {
  id: string;
  label: string;
  category: "Minimal" | "Technical";
}

export const BUILTIN_WALLPAPERS: BuiltinWallpaperMeta[] = [
  { id: "silicon", label: "Silicon & Dusk", category: "Minimal" },
  { id: "slate", label: "Classic Slate", category: "Minimal" },
  { id: "schematic", label: "ECE Schematic", category: "Technical" },
  { id: "horizon", label: "Pine Horizon", category: "Minimal" },
];

export const isCustomWallpaperId = (id: string): boolean => id.startsWith(CUSTOM_PREFIX);
export const customWallpaperKey = (id: string): string => (isCustomWallpaperId(id) ? id.slice(CUSTOM_PREFIX.length) : id);

export function validateWallpaperFile(file: Pick<File, "type" | "size" | "name">): string | null {
  if (!ALLOWED_WALLPAPER_TYPES.has(file.type)) {
    return "Unsupported image format. Please choose a PNG, JPG, WebP, or GIF image.";
  }
  if (file.size <= 0) {
    return "Selected file is empty.";
  }
  if (file.size > MAX_WALLPAPER_BYTES) {
    return `Image is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum allowed size is 8 MB.`;
  }
  return null;
}

const listeners = new Set<() => void>();
function emitWallpaperChange() {
  listeners.forEach((l) => l());
}

export function subscribeWallpapers(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

async function readImageDimensions(blob: Blob): Promise<{ width?: number; height?: number }> {
  if (typeof window === "undefined" || typeof createImageBitmap !== "function") return {};
  try {
    const bmp = await createImageBitmap(blob);
    const dims = { width: bmp.width, height: bmp.height };
    bmp.close();
    return dims;
  } catch {
    return {};
  }
}

export async function listCustomWallpapers(): Promise<StoredWallpaper[]> {
  const rows = await idbGetAll<StoredWallpaper>(STORES.wallpapers);
  return rows.sort((a, b) => b.createdAt - a.createdAt);
}

export async function getCustomWallpaper(idOrKey: string): Promise<StoredWallpaper | null> {
  return idbGet<StoredWallpaper>(STORES.wallpapers, customWallpaperKey(idOrKey));
}

export async function uploadCustomWallpaper(
  file: File,
  category = "Custom",
): Promise<StoredWallpaper> {
  const err = validateWallpaperFile(file);
  if (err) throw new Error(err);

  const dims = await readImageDimensions(file);
  if (dims.width && dims.height && (dims.width < 100 || dims.height < 100)) {
    throw new Error("Image dimensions are too small. Please upload an image at least 100×100 pixels.");
  }

  const record: StoredWallpaper = {
    id: `wp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: file.name.replace(/\.[^.]+$/, "").slice(0, 64) || "Custom Wallpaper",
    category,
    mimeType: file.type,
    size: file.size,
    width: dims.width,
    height: dims.height,
    createdAt: Date.now(),
    blob: file,
  };

  await idbPut(STORES.wallpapers, record);
  emitWallpaperChange();
  return record;
}

export async function deleteCustomWallpaper(id: string): Promise<void> {
  await idbDelete(STORES.wallpapers, customWallpaperKey(id));
  if (readPref(PREF_KEYS.wallpaper, "silicon") === `${CUSTOM_PREFIX}${customWallpaperKey(id)}`) {
    writePref(PREF_KEYS.wallpaper, "silicon");
  }
  emitWallpaperChange();
}

export async function clearAllCustomWallpapers(): Promise<void> {
  await idbClear(STORES.wallpapers);
  if (isCustomWallpaperId(readPref(PREF_KEYS.wallpaper, "silicon"))) {
    writePref(PREF_KEYS.wallpaper, "silicon");
  }
  emitWallpaperChange();
}
