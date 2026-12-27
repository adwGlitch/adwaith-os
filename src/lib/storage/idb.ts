/**
 * Centralized IndexedDB storage wrapper for ADWAITH.OS.
 * Single database (`adwaithos-db`, v1) shared by M2 wallpapers, M3 VFS/notes, and M4 game saves.
 * Gracefully degrades when IndexedDB is unavailable (e.g., restricted private browsing or SSR).
 */

export const DB_NAME = "adwaithos-db";
export const DB_VERSION = 1;

export const STORES = {
  wallpapers: "wallpapers",
  vfs: "vfs",
  notes: "notes",
  games: "games",
} as const;

export type StoreName = (typeof STORES)[keyof typeof STORES];

export interface StoredWallpaper {
  id: string;
  name: string;
  category: string;
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  createdAt: number;
  blob: Blob;
}

let dbPromise: Promise<IDBDatabase | null> | null = null;

export function isIndexedDbAvailable(): boolean {
  return typeof window !== "undefined" && typeof window.indexedDB !== "undefined";
}

export function openOsDb(): Promise<IDBDatabase | null> {
  if (!isIndexedDbAvailable()) return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORES.wallpapers)) {
          db.createObjectStore(STORES.wallpapers, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STORES.vfs)) {
          db.createObjectStore(STORES.vfs, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STORES.notes)) {
          db.createObjectStore(STORES.notes, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STORES.games)) {
          db.createObjectStore(STORES.games, { keyPath: "gameId" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        dbPromise = null;
        resolve(null);
      };
    } catch {
      dbPromise = null;
      resolve(null);
    }
  });

  return dbPromise;
}

function runTx<T>(
  storeName: StoreName,
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T | null> {
  return openOsDb().then((db) => {
    if (!db) return null;
    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const req = fn(store);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => reject(req.error ?? new Error(`IndexedDB error in ${storeName}`));
      } catch (err) {
        reject(err);
      }
    });
  });
}

export async function idbGetAll<T>(storeName: StoreName): Promise<T[]> {
  try {
    const res = await runTx<T[]>(storeName, "readonly", (s) => s.getAll());
    return Array.isArray(res) ? res : [];
  } catch {
    return [];
  }
}

export async function idbGet<T>(storeName: StoreName, key: IDBValidKey): Promise<T | null> {
  try {
    return await runTx<T>(storeName, "readonly", (s) => s.get(key));
  } catch {
    return null;
  }
}

export async function idbPut<T>(storeName: StoreName, value: T): Promise<boolean> {
  try {
    await runTx(storeName, "readwrite", (s) => s.put(value));
    return true;
  } catch (err) {
    if (err instanceof DOMException && err.name === "QuotaExceededError") {
      throw new Error("Browser storage quota exceeded. Remove unused files or wallpapers and try again.");
    }
    throw err;
  }
}

export async function idbDelete(storeName: StoreName, key: IDBValidKey): Promise<boolean> {
  try {
    await runTx(storeName, "readwrite", (s) => s.delete(key));
    return true;
  } catch {
    return false;
  }
}

export async function idbClear(storeName: StoreName): Promise<boolean> {
  try {
    await runTx(storeName, "readwrite", (s) => s.clear());
    return true;
  } catch {
    return false;
  }
}

export async function idbCount(storeName: StoreName): Promise<number> {
  try {
    const res = await runTx<number>(storeName, "readonly", (s) => s.count());
    return typeof res === "number" ? res : 0;
  } catch {
    return 0;
  }
}

export interface StorageSummary {
  supported: boolean;
  usageBytes: number | null;
  quotaBytes: number | null;
  counts: Record<StoreName, number>;
  wallpaperBytes: number;
}

export async function getStorageSummary(): Promise<StorageSummary> {
  const [wpList, vfsCount, notesCount, gamesCount] = await Promise.all([
    idbGetAll<StoredWallpaper>(STORES.wallpapers),
    idbCount(STORES.vfs),
    idbCount(STORES.notes),
    idbCount(STORES.games),
  ]);

  const wallpaperBytes = wpList.reduce((acc, w) => acc + (w.size || 0), 0);
  let usageBytes: number | null = null;
  let quotaBytes: number | null = null;

  if (typeof navigator !== "undefined" && navigator.storage?.estimate) {
    try {
      const est = await navigator.storage.estimate();
      usageBytes = typeof est.usage === "number" ? est.usage : null;
      quotaBytes = typeof est.quota === "number" ? est.quota : null;
    } catch {
      /* ignore estimate errors */
    }
  }

  return {
    supported: isIndexedDbAvailable(),
    usageBytes,
    quotaBytes,
    counts: {
      wallpapers: wpList.length,
      vfs: vfsCount,
      notes: notesCount,
      games: gamesCount,
    },
    wallpaperBytes,
  };
}
