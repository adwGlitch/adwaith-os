"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { APPS, HIDDEN_APP_IDS } from "@/lib/apps-meta";
import buildInfo from "@/data/build-info.json";
import { osName, osVersion } from "@/lib/site";
import { profile } from "@/data/profile";
import { PREF_KEYS, usePref } from "@/lib/prefs";
import { playSound } from "@/lib/sound";
import {
  ACCENT_PRESETS,
  type AnimationIntensity,
  type TaskbarPosition,
  type TaskbarSize,
  type ThemeMode,
  type WallpaperFitMode,
} from "@/lib/settings/types";
import { exportSettingsJson, resetSettings, useSettings } from "@/lib/settings/store";
import {
  BUILTIN_WALLPAPERS,
  CUSTOM_PREFIX,
  clearAllCustomWallpapers,
  deleteCustomWallpaper,
  listCustomWallpapers,
  subscribeWallpapers,
  uploadCustomWallpaper,
} from "@/lib/settings/wallpapers";
import { getStorageSummary, idbClear, STORES, type StorageSummary, type StoredWallpaper } from "@/lib/storage/idb";
import { createBackup, restoreBackup, validateBackupJson, type BackupValidationResult } from "@/lib/storage/backup";
import { runIntegrityCheck, type IntegrityIssue } from "@/lib/storage/integrity";
import { clearSavedSession, readSavedSession, saveSessionFromWindows } from "@/lib/session/store";
import { useWm, useWmState } from "@/components/os/WindowManager";
import { useDialog } from "@/components/os/DialogHost";
import { PixelIcon } from "@/components/os/PixelIcon";

type CategoryId =
  | "system"
  | "personalization"
  | "display"
  | "sound"
  | "notifications"
  | "applications"
  | "storage"
  | "privacy"
  | "accessibility"
  | "about";

const CATEGORIES: Array<{ id: CategoryId; label: string; desc: string }> = [
  { id: "system", label: "System", desc: "Desktop layout, taskbar & quick controls" },
  { id: "personalization", label: "Personalization", desc: "Wallpaper Studio, theme & accent colors" },
  { id: "display", label: "Display", desc: "Scaling, animations, CRT & wallpaper mode" },
  { id: "sound", label: "Sound", desc: "Volume, startup & notification audio" },
  { id: "notifications", label: "Notifications", desc: "Do Not Disturb, previews & per-app alerts" },
  { id: "applications", label: "Applications", desc: "Installed apps & running status" },
  { id: "storage", label: "Storage", desc: "IndexedDB usage & cleanup" },
  { id: "privacy", label: "Privacy", desc: "Local-only data, export & reset" },
  { id: "accessibility", label: "Accessibility", desc: "Reduced motion, contrast & focus rings" },
  { id: "about", label: "About ADWAITH.OS", desc: "Version, build info & credits" },
];

function fmtBytes(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return "Unavailable";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function CustomWallpaperThumb({
  item,
  active,
  onApply,
  onDelete,
}: {
  item: StoredWallpaper;
  active: boolean;
  onApply: () => void;
  onDelete: () => void;
}) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const u = URL.createObjectURL(item.blob);
    const t = window.setTimeout(() => setUrl(u), 0);
    return () => {
      window.clearTimeout(t);
      URL.revokeObjectURL(u);
    };
  }, [item.blob]);

  return (
    <div
      style={{
        border: active ? "2px solid var(--os-accent, #4ade80)" : "1px solid #334155",
        borderRadius: 6,
        overflow: "hidden",
        background: "#121720",
      }}
    >
      <div style={{ height: 74, background: "#0b0e14", display: "grid", placeItems: "center" }}>
        {url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        )}
      </div>
      <div className="flex flex-col gap-1 p-2">
        <span className="truncate text-[12px] font-medium" style={{ color: "#eef2f8" }} title={item.name}>
          {item.name}
        </span>
        <span className="text-[11px]" style={{ color: "#94a3b8" }}>
          {fmtBytes(item.size)}
          {item.width && item.height ? ` · ${item.width}×${item.height}` : ""}
        </span>
        <div className="mt-1 flex gap-1">
          <button type="button" className="btn btn-sm flex-1" onClick={onApply}>
            {active ? "Active" : "Apply"}
          </button>
          <button type="button" className="btn btn-sm" onClick={onDelete} aria-label={`Remove ${item.name}`}>
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}

const VALID_CATS = new Set<CategoryId>([
  "system",
  "personalization",
  "display",
  "sound",
  "notifications",
  "applications",
  "storage",
  "privacy",
  "accessibility",
  "about",
]);

const WP_PREVIEW_BG: Record<string, string> = {
  silicon: "linear-gradient(180deg, #131e2c 0%, #233950 55%, #12272a 100%)",
  slate: "linear-gradient(135deg, #254454 0%, #1b2838 100%)",
  schematic: "radial-gradient(circle at 75% 70%, rgba(30,92,69,0.7) 0%, #142336 72%)",
  horizon: "linear-gradient(180deg, #0d1b33 0%, #1d3d61 52%, #102923 100%)",
};

export function SettingsApp({ tab }: { tab?: string }) {
  const [settings, patchSettings] = useSettings();
  const [wallpaper, setWallpaper] = usePref(PREF_KEYS.wallpaper, "silicon");
  const [crt, setCrt] = usePref(PREF_KEYS.crt, "on");
  const [sound, setSound] = usePref(PREF_KEYS.sound, "0");
  const [tips, setTips] = usePref(PREF_KEYS.tips, "1");
  const [iconSize, setIconSize] = usePref(PREF_KEYS.desktopIconSize, "md");
  const [, setPositionsRaw] = usePref(PREF_KEYS.desktopPositions, "{}");

  const { open, close } = useWm();
  const wmState = useWmState();
  const showDialog = useDialog();

  const [active, setActive] = useState<CategoryId>(
    tab && VALID_CATS.has(tab as CategoryId) ? (tab as CategoryId) : "personalization",
  );
  useEffect(() => {
    if (tab && VALID_CATS.has(tab as CategoryId)) {
      const t = window.setTimeout(() => setActive(tab as CategoryId), 0);
      return () => window.clearTimeout(t);
    }
  }, [tab]);
  const [search, setSearch] = useState("");
  const [customWalls, setCustomWalls] = useState<StoredWallpaper[]>([]);
  const [wpCollection, setWpCollection] = useState<string>("All");
  const [wpError, setWpError] = useState<string | null>(null);
  const [wpBusy, setWpBusy] = useState(false);
  const [storage, setStorage] = useState<StorageSummary | null>(null);
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const [backupPreview, setBackupPreview] = useState<BackupValidationResult | null>(null);
  const [restoreMode, setRestoreMode] = useState<"merge" | "replace">("merge");
  const [integrity, setIntegrity] = useState<IntegrityIssue[] | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const backupFileRef = useRef<HTMLInputElement>(null);

  const refreshWallpapers = useCallback(async () => {
    setCustomWalls(await listCustomWallpapers());
  }, []);

  const refreshStorage = useCallback(async () => {
    setStorage(await getStorageSummary());
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => {
      void refreshWallpapers();
      void refreshStorage();
    }, 0);
    const unsub = subscribeWallpapers(() => {
      void refreshWallpapers();
      void refreshStorage();
    });
    return () => {
      window.clearTimeout(t);
      unsub();
    };
  }, [refreshStorage, refreshWallpapers]);

  const filteredCats = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return CATEGORIES;
    return CATEGORIES.filter((c) => c.label.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q));
  }, [search]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setWpError(null);
    setWpBusy(true);
    try {
      const rec = await uploadCustomWallpaper(file, wpCollection === "All" ? "Custom" : wpCollection);
      setWallpaper(`${CUSTOM_PREFIX}${rec.id}`);
      playSound("notify");
    } catch (err) {
      setWpError(err instanceof Error ? err.message : "Failed to upload wallpaper.");
    } finally {
      setWpBusy(false);
    }
  };

  const handleExport = () => {
    const blob = new Blob([exportSettingsJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "adwaith-os-settings.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFullBackupExport = async () => {
    try {
      setBackupStatus("Preparing backup…");
      const env = await createBackup();
      const date = new Date().toISOString().slice(0, 10);
      const blob = new Blob([JSON.stringify(env, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `adwaith-os-backup-${date}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setBackupStatus(`Backup prepared (${fmtBytes(blob.size)}).`);
      playSound("notify");
    } catch (err) {
      setBackupStatus(err instanceof Error ? err.message : "Failed to create backup.");
    }
  };

  const handleBackupSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      const text = await f.text();
      const res = validateBackupJson(text);
      setBackupPreview(res);
      setBackupStatus(res.valid ? "Backup validated and ready to restore." : `Invalid backup: ${res.errors.join(" ")}`);
    } catch {
      setBackupStatus("Could not read selected backup file.");
    }
  };

  const applyBackupRestore = () => {
    const env = backupPreview?.envelope;
    if (!env) return;
    const run = () => {
      void restoreBackup(env, restoreMode)
        .then(() => {
          setBackupStatus(`Restore (${restoreMode}) completed successfully.`);
          setBackupPreview(null);
          void refreshWallpapers();
          void refreshStorage();
          playSound("notify");
        })
        .catch((err) => {
          setBackupStatus(err instanceof Error ? err.message : "Restore failed.");
        });
    };
    if (restoreMode === "replace") {
      showDialog({
        title: "Confirm Full Replacement Restore",
        icon: "bin",
        heading: "Replace existing OS data with backup?",
        message: "This replaces your current settings, notes, VFS items, games, and wallpapers in the backup.",
        buttons: [{ label: "Replace & Restore", primary: true, onClick: run }, { label: "Cancel" }],
      });
    } else {
      run();
    }
  };

  const confirmResetAll = () => {
    showDialog({
      title: "Reset Settings",
      icon: "gear",
      heading: "Reset all preferences to defaults?",
      message: "This restores theme, accent, taskbar, sound, display, and accessibility settings. Uploaded wallpapers stay intact.",
      buttons: [
        {
          label: "Reset Settings",
          primary: true,
          onClick: () => {
            resetSettings();
            playSound("close");
          },
        },
        { label: "Cancel" },
      ],
    });
  };

  const confirmClearWallpapers = () => {
    showDialog({
      title: "Clear Uploaded Wallpapers",
      icon: "bin",
      heading: "Delete all custom wallpapers?",
      message: "Removes all custom images stored in IndexedDB and restores the default Silicon & Dusk wallpaper.",
      buttons: [
        {
          label: "Delete All",
          primary: true,
          onClick: () => void clearAllCustomWallpapers(),
        },
        { label: "Cancel" },
      ],
    });
  };

  const activeMeta = CATEGORIES.find((c) => c.id === active) ?? CATEGORIES[0];
  const publicApps = APPS.filter((a) => !HIDDEN_APP_IDS.has(a.id));

  const cardStyle: React.CSSProperties = {
    background: "#131922",
    border: "1px solid #263041",
    borderRadius: 6,
    padding: 14,
  };

  const labelStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    fontSize: 13.5,
    color: "#e2e8f0",
  };

  return (
    <div
      className="flex h-full min-h-0 flex-col md:flex-row"
      style={{ background: "#0d1219", color: "#e5ecf5", fontFamily: "var(--font-body)" }}
    >
      {/* Sidebar */}
      <aside
        aria-label="Settings categories"
        className="flex shrink-0 flex-col gap-2 p-3 md:w-[228px]"
        style={{ background: "#0a0e14", borderRight: "1px solid #1f2836", borderBottom: "1px solid #1f2836" }}
      >
        <div className="flex items-center gap-2 px-1">
          <PixelIcon name="gear" size={20} />
          <strong style={{ fontFamily: "var(--font-pixel)", fontSize: 16, letterSpacing: "0.06em" }}>
            SETTINGS.exe
          </strong>
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search settings…"
          aria-label="Search settings"
          className="w-full px-2.5 py-1.5 text-[12.5px]"
          style={{
            background: "#141b25",
            color: "#eef2f8",
            border: "1px solid #2c384b",
            borderRadius: 4,
          }}
        />
        <nav className="flex gap-1 overflow-x-auto md:flex-col md:overflow-y-auto">
          {filteredCats.map((c) => {
            const isSel = c.id === active;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActive(c.id)}
                className="min-h-[40px] shrink-0 whitespace-nowrap rounded px-3 py-1.5 text-left text-[13px] transition-colors md:min-h-0"
                style={{
                  background: isSel ? "rgba(74, 222, 128, 0.14)" : "transparent",
                  color: isSel ? "var(--os-accent, #4ade80)" : "#cbd5e1",
                  borderLeft: isSel ? "2px solid var(--os-accent, #4ade80)" : "2px solid transparent",
                  fontWeight: isSel ? 600 : 400,
                }}
              >
                {c.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="scroll-retro min-h-0 flex-1 overflow-y-auto p-4 md:p-5">
        <header className="mb-4">
          <h1 className="m-0 text-[20px] font-semibold" style={{ color: "#f1f5f9" }}>
            {activeMeta.label}
          </h1>
          <p className="m-0 mt-0.5 text-[13px]" style={{ color: "#94a3b8" }}>
            {activeMeta.desc}
          </p>
        </header>

        <div className="flex flex-col gap-3">
          {/* 1. SYSTEM */}
          {active === "system" && (
            <>
              <section style={cardStyle} className="flex flex-col gap-3">
                <h2 className="m-0 text-[14px] font-semibold" style={{ color: "#f8fafc" }}>Desktop &amp; Icons</h2>
                <label style={labelStyle}>
                  <span>Desktop icon size</span>
                  <select
                    value={iconSize}
                    onChange={(e) => setIconSize(e.target.value)}
                    className="rounded px-2 py-1 text-[13px]"
                    style={{ background: "#1a2330", color: "#f1f5f9", border: "1px solid #334155" }}
                  >
                    <option value="sm">Small</option>
                    <option value="md">Medium</option>
                    <option value="lg">Large</option>
                  </select>
                </label>
                <label style={labelStyle}>
                  <span>Grid spacing</span>
                  <select
                    value={settings.gridSpacing}
                    onChange={(e) => patchSettings({ gridSpacing: e.target.value as "compact" | "normal" | "spacious" })}
                    className="rounded px-2 py-1 text-[13px]"
                    style={{ background: "#1a2330", color: "#f1f5f9", border: "1px solid #334155" }}
                  >
                    <option value="compact">Compact</option>
                    <option value="normal">Normal</option>
                    <option value="spacious">Spacious</option>
                  </select>
                </label>
                <label style={labelStyle}>
                  <span>Show desktop icon labels</span>
                  <input
                    type="checkbox"
                    checked={settings.showDesktopLabels}
                    onChange={(e) => patchSettings({ showDesktopLabels: e.target.checked })}
                  />
                </label>
                <div>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      setPositionsRaw("{}");
                      playSound("click");
                    }}
                  >
                    Reset Desktop Icon Grid
                  </button>
                </div>
              </section>

              <section style={cardStyle} className="flex flex-col gap-3">
                <h2 className="m-0 text-[14px] font-semibold" style={{ color: "#f8fafc" }}>Session Manager</h2>
                <label style={labelStyle}>
                  <span>Restore previous session on startup</span>
                  <input
                    type="checkbox"
                    checked={settings.restorePreviousSession}
                    onChange={(e) => patchSettings({ restorePreviousSession: e.target.checked })}
                  />
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      saveSessionFromWindows(wmState.windows);
                      playSound("notify");
                    }}
                  >
                    Save Current Session
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      const saved = readSavedSession();
                      if (saved) saved.windows.forEach((w) => open(w.id.startsWith("project:") ? w.id : w.appId, w.props));
                    }}
                  >
                    Restore Saved Session
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      clearSavedSession();
                      playSound("close");
                    }}
                  >
                    Clear Saved Session
                  </button>
                </div>
              </section>

              <section style={cardStyle} className="flex flex-col gap-3">
                <h2 className="m-0 text-[14px] font-semibold" style={{ color: "#f8fafc" }}>Taskbar</h2>
                <label style={labelStyle}>
                  <span>Taskbar position</span>
                  <select
                    value={settings.taskbarPosition}
                    onChange={(e) => patchSettings({ taskbarPosition: e.target.value as TaskbarPosition })}
                    className="rounded px-2 py-1 text-[13px]"
                    style={{ background: "#1a2330", color: "#f1f5f9", border: "1px solid #334155" }}
                  >
                    <option value="bottom">Bottom</option>
                    <option value="top">Top</option>
                  </select>
                </label>
                <label style={labelStyle}>
                  <span>Taskbar size</span>
                  <select
                    value={settings.taskbarSize}
                    onChange={(e) => patchSettings({ taskbarSize: e.target.value as TaskbarSize })}
                    className="rounded px-2 py-1 text-[13px]"
                    style={{ background: "#1a2330", color: "#f1f5f9", border: "1px solid #334155" }}
                  >
                    <option value="compact">Compact</option>
                    <option value="normal">Normal</option>
                    <option value="large">Large</option>
                  </select>
                </label>
                <label style={labelStyle}>
                  <span>Auto-hide taskbar (hover edge to reveal)</span>
                  <input
                    type="checkbox"
                    checked={settings.taskbarAutoHide}
                    onChange={(e) => patchSettings({ taskbarAutoHide: e.target.checked })}
                  />
                </label>
                <label style={labelStyle}>
                  <span>Show search button on taskbar</span>
                  <input
                    type="checkbox"
                    checked={settings.showTaskbarSearch}
                    onChange={(e) => patchSettings({ showTaskbarSearch: e.target.checked })}
                  />
                </label>
                <label style={labelStyle}>
                  <span>Show clock &amp; date</span>
                  <input
                    type="checkbox"
                    checked={settings.showTaskbarClock}
                    onChange={(e) => patchSettings({ showTaskbarClock: e.target.checked })}
                  />
                </label>
                <label style={labelStyle}>
                  <span>Show notification badge</span>
                  <input
                    type="checkbox"
                    checked={settings.showNotificationBadge}
                    onChange={(e) => patchSettings({ showNotificationBadge: e.target.checked })}
                  />
                </label>
              </section>
            </>
          )}

          {/* 2. PERSONALIZATION (Theme + Wallpaper Studio) */}
          {active === "personalization" && (
            <>
              <section style={cardStyle} className="flex flex-col gap-3">
                <h2 className="m-0 text-[14px] font-semibold" style={{ color: "#f8fafc" }}>Theme &amp; Accent</h2>
                <div className="flex flex-wrap gap-2">
                  {(["dark", "light", "system"] as ThemeMode[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`btn btn-sm ${settings.theme === t ? "btn-primary" : ""}`}
                      onClick={() => patchSettings({ theme: t })}
                    >
                      {t[0].toUpperCase() + t.slice(1)} Theme
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {ACCENT_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      aria-label={p.label}
                      title={p.label}
                      onClick={() => patchSettings({ accentColor: p.color })}
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: "50%",
                        background: p.color,
                        border: settings.accentColor === p.color ? "2px solid #fff" : "2px solid transparent",
                        cursor: "pointer",
                      }}
                    />
                  ))}
                  <label className="ml-2 flex items-center gap-2 text-[12.5px]" style={{ color: "#cbd5e1" }}>
                    Custom
                    <input
                      type="color"
                      value={settings.accentColor}
                      onChange={(e) => patchSettings({ accentColor: e.target.value })}
                      aria-label="Custom accent color"
                    />
                  </label>
                </div>
                <label style={labelStyle}>
                  <span>Window transparency ({Math.round(settings.windowTransparency * 100)}%)</span>
                  <input
                    type="range"
                    min={0.85}
                    max={1}
                    step={0.01}
                    value={settings.windowTransparency}
                    onChange={(e) => patchSettings({ windowTransparency: Number(e.target.value) })}
                  />
                </label>
                <label style={labelStyle}>
                  <span>Corner radius ({settings.cornerRadius}px)</span>
                  <input
                    type="range"
                    min={0}
                    max={12}
                    step={1}
                    value={settings.cornerRadius}
                    onChange={(e) => patchSettings({ cornerRadius: Number(e.target.value) })}
                  />
                </label>
                <label style={labelStyle}>
                  <span>Background blur (subtle)</span>
                  <input
                    type="checkbox"
                    checked={settings.windowBlur}
                    onChange={(e) => patchSettings({ windowBlur: e.target.checked })}
                  />
                </label>
              </section>

              <section style={cardStyle} className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="m-0 text-[14px] font-semibold" style={{ color: "#f8fafc" }}>Wallpaper Studio</h2>
                    <p className="m-0 text-[12px]" style={{ color: "#94a3b8" }}>
                      Built-in SVGs &amp; custom uploads stored as Blobs in IndexedDB (max 8 MB).
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleUpload}
                      hidden
                    />
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      disabled={wpBusy}
                      onClick={() => fileRef.current?.click()}
                    >
                      {wpBusy ? "Uploading…" : "Upload Image"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setWallpaper("silicon")}
                    >
                      Restore Default
                    </button>
                  </div>
                </div>

                {wpError && (
                  <p role="alert" className="m-0 rounded px-2.5 py-1.5 text-[12.5px]" style={{ background: "#3b1719", color: "#fecaca" }}>
                    {wpError}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  {["All", "Minimal", "Technical", "Custom"].map((col) => (
                    <button
                      key={col}
                      type="button"
                      className={`btn btn-sm ${wpCollection === col ? "btn-primary" : ""}`}
                      onClick={() => setWpCollection(col)}
                    >
                      {col}
                    </button>
                  ))}
                  <label className="ml-auto flex items-center gap-2 text-[12.5px]" style={{ color: "#cbd5e1" }}>
                    Fit
                    <select
                      value={settings.wallpaperFit}
                      onChange={(e) => patchSettings({ wallpaperFit: e.target.value as WallpaperFitMode })}
                      className="rounded px-2 py-0.5 text-[12.5px]"
                      style={{ background: "#1a2330", color: "#f1f5f9", border: "1px solid #334155" }}
                    >
                      <option value="fill">Fill</option>
                      <option value="fit">Fit</option>
                      <option value="stretch">Stretch</option>
                      <option value="center">Center</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {BUILTIN_WALLPAPERS.filter((w) => wpCollection === "All" || w.category === wpCollection).map((w) => {
                    const isAct = wallpaper === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => setWallpaper(w.id)}
                        className="overflow-hidden rounded text-left"
                        style={{
                          background: "#161e2a",
                          border: isAct ? "2px solid var(--os-accent, #4ade80)" : "1px solid #2b3749",
                          color: "#eef2f8",
                          padding: 0,
                        }}
                      >
                        <div
                          aria-hidden="true"
                          style={{
                            height: 62,
                            background: WP_PREVIEW_BG[w.id] ?? "#1b2838",
                            borderBottom: "1px solid rgba(255,255,255,0.08)",
                          }}
                        />
                        <div className="p-2">
                          <span className="block text-[13px] font-medium">{w.label}</span>
                          <span className="text-[11px]" style={{ color: isAct ? "var(--os-accent, #4ade80)" : "#94a3b8" }}>
                            {w.category} · {isAct ? "Active" : "Apply"}
                          </span>
                        </div>
                      </button>
                    );
                  })}

                  {(wpCollection === "All" || wpCollection === "Custom") &&
                    customWalls.map((cw) => (
                      <CustomWallpaperThumb
                        key={cw.id}
                        item={cw}
                        active={wallpaper === `${CUSTOM_PREFIX}${cw.id}`}
                        onApply={() => setWallpaper(`${CUSTOM_PREFIX}${cw.id}`)}
                        onDelete={() => void deleteCustomWallpaper(cw.id)}
                      />
                    ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <label className="flex items-center gap-2 text-[13px]" style={{ color: "#cbd5e1" }}>
                    <input
                      type="checkbox"
                      checked={settings.slideshowEnabled}
                      onChange={(e) => patchSettings({ slideshowEnabled: e.target.checked })}
                    />
                    Slideshow rotation
                  </label>
                  <label className="flex items-center gap-2 text-[12.5px]" style={{ color: "#94a3b8" }}>
                    Interval (sec)
                    <input
                      type="number"
                      min={10}
                      max={300}
                      value={settings.slideshowIntervalSec}
                      onChange={(e) => patchSettings({ slideshowIntervalSec: Number(e.target.value) })}
                      className="w-16 rounded px-1.5 py-0.5 text-[12.5px]"
                      style={{ background: "#1a2330", color: "#f1f5f9", border: "1px solid #334155" }}
                    />
                  </label>
                </div>
              </section>
            </>
          )}

          {/* 3. DISPLAY */}
          {active === "display" && (
            <section style={cardStyle} className="flex flex-col gap-3">
              <p className="m-0 text-[12.5px]" style={{ color: "#94a3b8" }}>
                Browser-based workspace scaling. Physical monitor resolution and hardware brightness remain controlled by your OS.
              </p>
              <label style={labelStyle}>
                <span>Interface font scale ({Math.round(settings.fontSizeScale * 100)}%)</span>
                <input
                  type="range"
                  min={0.9}
                  max={1.25}
                  step={0.05}
                  value={settings.fontSizeScale}
                  onChange={(e) => patchSettings({ fontSizeScale: Number(e.target.value) })}
                />
              </label>
              <label style={labelStyle}>
                <span>UI scale ({Math.round(settings.uiScale * 100)}%)</span>
                <input
                  type="range"
                  min={0.9}
                  max={1.2}
                  step={0.05}
                  value={settings.uiScale}
                  onChange={(e) => patchSettings({ uiScale: Number(e.target.value) })}
                />
              </label>
              <label style={labelStyle}>
                <span>Window animation intensity</span>
                <select
                  value={settings.animationIntensity}
                  onChange={(e) => patchSettings({ animationIntensity: e.target.value as AnimationIntensity })}
                  className="rounded px-2 py-1 text-[13px]"
                  style={{ background: "#1a2330", color: "#f1f5f9", border: "1px solid #334155" }}
                >
                  <option value="full">Full</option>
                  <option value="subtle">Subtle</option>
                  <option value="none">None</option>
                </select>
              </label>
              <label style={labelStyle}>
                <span>CRT scanlines overlay</span>
                <input
                  type="checkbox"
                  checked={crt === "on"}
                  onChange={(e) => setCrt(e.target.checked ? "on" : "off")}
                />
              </label>
            </section>
          )}

          {/* 4. SOUND */}
          {active === "sound" && (
            <section style={cardStyle} className="flex flex-col gap-3">
              <label style={labelStyle}>
                <span>Master UI sound effects</span>
                <input
                  type="checkbox"
                  checked={sound === "1"}
                  onChange={(e) => {
                    const next = e.target.checked ? "1" : "0";
                    setSound(next);
                    if (next === "1") playSound("open", true);
                  }}
                />
              </label>
              <label style={labelStyle}>
                <span>Master volume ({settings.masterVolume}%)</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={settings.masterVolume}
                  onChange={(e) => patchSettings({ masterVolume: Number(e.target.value) })}
                />
              </label>
              <label style={labelStyle}>
                <span>Startup power-on sound</span>
                <input
                  type="checkbox"
                  checked={settings.startupSound}
                  onChange={(e) => patchSettings({ startupSound: e.target.checked })}
                />
              </label>
              <label style={labelStyle}>
                <span>Notification sound</span>
                <input
                  type="checkbox"
                  checked={settings.notificationSound}
                  onChange={(e) => patchSettings({ notificationSound: e.target.checked })}
                />
              </label>
              <div>
                <button type="button" className="btn btn-sm" onClick={() => playSound("notify", true)}>
                  Test Sound
                </button>
              </div>
            </section>
          )}

          {/* 5. NOTIFICATIONS */}
          {active === "notifications" && (
            <section style={cardStyle} className="flex flex-col gap-3">
              <label style={labelStyle}>
                <span>Enable notifications &amp; desktop tips</span>
                <input
                  type="checkbox"
                  checked={settings.notificationsEnabled && tips === "1"}
                  onChange={(e) => {
                    patchSettings({ notificationsEnabled: e.target.checked });
                    setTips(e.target.checked ? "1" : "0");
                  }}
                />
              </label>
              <label style={labelStyle}>
                <span>Do Not Disturb (silence alerts &amp; sounds)</span>
                <input
                  type="checkbox"
                  checked={settings.dnd}
                  onChange={(e) => patchSettings({ dnd: e.target.checked })}
                />
              </label>
              <label style={labelStyle}>
                <span>Show message previews</span>
                <input
                  type="checkbox"
                  checked={settings.notificationPreviews}
                  onChange={(e) => patchSettings({ notificationPreviews: e.target.checked })}
                />
              </label>
            </section>
          )}

          {/* 6. APPLICATIONS */}
          {active === "applications" && (
            <section style={cardStyle} className="flex flex-col gap-2">
              <p className="m-0 mb-1 text-[12.5px]" style={{ color: "#94a3b8" }}>
                Built-in ADWAITH.OS applications registered in the window manager.
              </p>
              {publicApps.map((app) => {
                const running = Boolean(wmState.windows[app.id]);
                return (
                  <div
                    key={app.id}
                    className="flex items-center justify-between gap-2 rounded p-2"
                    style={{ background: "#171f2b", border: "1px solid #263142" }}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <PixelIcon name={app.icon} size={22} />
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-medium" style={{ color: "#eef2f8" }}>
                          {app.title}
                        </div>
                        <div className="truncate text-[11.5px]" style={{ color: "#94a3b8" }}>
                          {app.blurb}
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {running && (
                        <button type="button" className="btn btn-sm" onClick={() => close(app.id)}>
                          Close
                        </button>
                      )}
                      <button type="button" className="btn btn-sm" onClick={() => open(app.id)}>
                        {running ? "Focus" : "Open"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </section>
          )}

          {/* 7. STORAGE */}
          {active === "storage" && (
            <>
              <section style={cardStyle} className="flex flex-col gap-3">
                <h2 className="m-0 text-[14px] font-semibold" style={{ color: "#f8fafc" }}>Browser Storage Overview</h2>
                <dl className="m-0 grid grid-cols-1 gap-x-3 gap-y-1.5 text-[13px] sm:grid-cols-[160px_1fr]">
                  <dt style={{ color: "#94a3b8" }}>IndexedDB</dt>
                  <dd className="m-0">{storage?.supported ? "Available" : "Unavailable"}</dd>
                  <dt style={{ color: "#94a3b8" }}>Estimated usage</dt>
                  <dd className="m-0">
                    {storage ? `${fmtBytes(storage.usageBytes)} / ${fmtBytes(storage.quotaBytes)}` : "Loading…"}
                  </dd>
                  <dt style={{ color: "#94a3b8" }}>Uploaded wallpapers</dt>
                  <dd className="m-0">
                    {storage ? `${storage.counts.wallpapers} (${fmtBytes(storage.wallpaperBytes)})` : "Loading…"}
                  </dd>
                  <dt style={{ color: "#94a3b8" }}>Virtual filesystem</dt>
                  <dd className="m-0">{storage ? `${storage.counts.vfs} items` : "Loading…"}</dd>
                  <dt style={{ color: "#94a3b8" }}>Notes</dt>
                  <dd className="m-0">{storage ? `${storage.counts.notes} notes` : "Loading…"}</dd>
                  <dt style={{ color: "#94a3b8" }}>Game saves</dt>
                  <dd className="m-0">{storage ? `${storage.counts.games} records` : "Loading…"}</dd>
                </dl>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button type="button" className="btn btn-sm" onClick={() => void refreshStorage()}>
                    Refresh
                  </button>
                  <button type="button" className="btn btn-sm" onClick={confirmClearWallpapers}>
                    Clear Uploaded Wallpapers
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() =>
                      showDialog({
                        title: "Clear Game Data",
                        icon: "bin",
                        heading: "Clear saved game records?",
                        message: "Deletes game high scores and saved progress stored in IndexedDB.",
                        buttons: [
                          {
                            label: "Clear",
                            primary: true,
                            onClick: () => void idbClear(STORES.games).then(refreshStorage),
                          },
                          { label: "Cancel" },
                        ],
                      })
                    }
                  >
                    Clear Game Data
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => void runIntegrityCheck().then(setIntegrity)}
                  >
                    Run Integrity Check
                  </button>
                </div>

                {integrity && (
                  <div className="rounded p-2.5 text-[12.5px]" style={{ background: "#0a0e14", border: "1px solid #243041" }}>
                    {integrity.length === 0 ? (
                      <span style={{ color: "var(--os-accent, #4ade80)" }}>✓ No data consistency issues detected.</span>
                    ) : (
                      <ul className="m-0 pl-4">
                        {integrity.map((it, idx) => (
                          <li key={idx}>
                            <strong>[{it.area}]</strong> {it.message} — <span style={{ color: "#94a3b8" }}>{it.suggestion}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </section>

              <section style={cardStyle} className="flex flex-col gap-3">
                <h2 className="m-0 text-[14px] font-semibold" style={{ color: "#f8fafc" }}>Backup &amp; Restore</h2>
                <p className="m-0 text-[12.5px]" style={{ color: "#94a3b8" }}>
                  Versioned local JSON backups including settings, notes, VFS, calendar events, games, project notes &amp; custom wallpapers.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn btn-sm btn-primary" onClick={() => void handleFullBackupExport()}>
                    Export Full Backup
                  </button>
                  <input ref={backupFileRef} type="file" accept="application/json,.json" hidden onChange={handleBackupSelect} />
                  <button type="button" className="btn btn-sm" onClick={() => backupFileRef.current?.click()}>
                    Import Backup File…
                  </button>
                </div>
                {backupStatus && (
                  <p className="m-0 text-[12px]" style={{ color: "var(--os-accent, #4ade80)" }}>{backupStatus}</p>
                )}
                {backupPreview?.valid && backupPreview.envelope && (
                  <div className="flex flex-col gap-2 rounded p-2.5 text-[12.5px]" style={{ background: "#0a0e14", border: "1px solid #243041" }}>
                    <div>
                      Validated backup v{backupPreview.envelope.version} · {backupPreview.envelope.exportedAt.slice(0, 10)}
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="flex items-center gap-1">
                        <input type="radio" checked={restoreMode === "merge"} onChange={() => setRestoreMode("merge")} />
                        Merge
                      </label>
                      <label className="flex items-center gap-1">
                        <input type="radio" checked={restoreMode === "replace"} onChange={() => setRestoreMode("replace")} />
                        Replace
                      </label>
                      <button type="button" className="btn btn-sm btn-primary" onClick={applyBackupRestore}>
                        Apply Restore
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </>
          )}

          {/* 8. PRIVACY */}
          {active === "privacy" && (
            <section style={cardStyle} className="flex flex-col gap-3">
              <p className="m-0 text-[13px]" style={{ color: "#cbd5e1" }}>
                ADWAITH.OS is 100% local-first. Your settings, desktop layout, and uploaded wallpapers stay strictly in
                your browser&apos;s localStorage and IndexedDB — no account, no cloud sync, no tracking.
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn btn-sm btn-primary" onClick={handleExport}>
                  Export Settings (JSON)
                </button>
                <button type="button" className="btn btn-sm" onClick={confirmResetAll}>
                  Reset All Settings to Default
                </button>
              </div>
            </section>
          )}

          {/* 9. ACCESSIBILITY */}
          {active === "accessibility" && (
            <section style={cardStyle} className="flex flex-col gap-3">
              <label style={labelStyle}>
                <span>Reduced motion (minimizes animations &amp; transitions)</span>
                <input
                  type="checkbox"
                  checked={settings.reducedMotion}
                  onChange={(e) => patchSettings({ reducedMotion: e.target.checked })}
                />
              </label>
              <label style={labelStyle}>
                <span>High-contrast mode</span>
                <input
                  type="checkbox"
                  checked={settings.highContrast}
                  onChange={(e) => patchSettings({ highContrast: e.target.checked })}
                />
              </label>
              <label style={labelStyle}>
                <span>Strong keyboard focus rings</span>
                <input
                  type="checkbox"
                  checked={settings.strongFocusRings}
                  onChange={(e) => patchSettings({ strongFocusRings: e.target.checked })}
                />
              </label>
              <label style={labelStyle}>
                <span>Text scaling ({Math.round(settings.fontSizeScale * 100)}%)</span>
                <input
                  type="range"
                  min={0.9}
                  max={1.25}
                  step={0.05}
                  value={settings.fontSizeScale}
                  onChange={(e) => patchSettings({ fontSizeScale: Number(e.target.value) })}
                />
              </label>
            </section>
          )}

          {/* 10. ABOUT */}
          {active === "about" && (
            <section style={cardStyle} className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <PixelIcon name="chip" size={40} />
                <div>
                  <div style={{ fontFamily: "var(--font-pixel)", fontSize: 22 }}>
                    ADWAITH<span style={{ color: "var(--os-accent, #4ade80)" }}>.OS</span>
                  </div>
                  <div className="text-[12.5px]" style={{ color: "#94a3b8" }}>
                    Version v{osVersion} · Build {buildInfo.commit}
                  </div>
                </div>
              </div>
              <dl className="m-0 grid grid-cols-1 gap-x-3 gap-y-1 text-[13px] sm:grid-cols-[130px_1fr]">
                <dt style={{ color: "#94a3b8" }}>OS Name</dt>
                <dd className="m-0">{osName}</dd>
                <dt style={{ color: "#94a3b8" }}>Owner</dt>
                <dd className="m-0">{profile.name} (@{profile.github.user})</dd>
                <dt style={{ color: "#94a3b8" }}>Build info</dt>
                <dd className="m-0">{buildInfo.sourceFiles} files · {buildInfo.components} components · {buildInfo.unitTests} unit tests</dd>
                <dt style={{ color: "#94a3b8" }}>Limitations</dt>
                <dd className="m-0">Browser-based OS simulation; no direct host filesystem, shell, or hardware access.</dd>
              </dl>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
