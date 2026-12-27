import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "./types";
import {
  __resetSettingsCacheForTests,
  exportSettingsJson,
  resetSettings,
  sanitizeSettings,
  updateSettings,
} from "./store";
import {
  customWallpaperKey,
  isCustomWallpaperId,
  MAX_WALLPAPER_BYTES,
  validateWallpaperFile,
} from "./wallpapers";

describe("M2 settings engine & wallpaper validation", () => {
  beforeEach(() => {
    __resetSettingsCacheForTests();
  });

  it("sanitizes invalid theme, accent hex, and out-of-range numeric values safely", () => {
    const clean = sanitizeSettings({
      theme: "neon-purple" as unknown as "dark",
      accentColor: "not-a-hex",
      windowTransparency: 0.1,
      cornerRadius: 99,
      slideshowIntervalSec: 1,
      masterVolume: 250,
      uiScale: 5,
      fontSizeScale: 0.2,
    });

    expect(clean.theme).toBe(DEFAULT_SETTINGS.theme);
    expect(clean.accentColor).toBe(DEFAULT_SETTINGS.accentColor);
    expect(clean.windowTransparency).toBe(0.85);
    expect(clean.cornerRadius).toBe(12);
    expect(clean.slideshowIntervalSec).toBe(10);
    expect(clean.masterVolume).toBe(100);
    expect(clean.uiScale).toBe(1.2);
    expect(clean.fontSizeScale).toBe(0.9);
  });

  it("updates, exports, and resets settings cleanly", () => {
    const updated = updateSettings({
      theme: "light",
      accentColor: "#60a5fa",
      taskbarPosition: "top",
      reducedMotion: true,
      wallpaperFit: "fit",
    });
    expect(updated.theme).toBe("light");
    expect(updated.accentColor).toBe("#60a5fa");
    expect(updated.taskbarPosition).toBe("top");
    expect(updated.reducedMotion).toBe(true);
    expect(updated.wallpaperFit).toBe("fit");

    const parsed = JSON.parse(exportSettingsJson()) as {
      format: string;
      version: number;
      settings: { theme: string; accentColor: string };
    };
    expect(parsed.format).toBe("adwaith-os-settings");
    expect(parsed.version).toBe(1);
    expect(parsed.settings.theme).toBe("light");

    const reset = resetSettings();
    expect(reset).toEqual(DEFAULT_SETTINGS);
  });

  it("validates wallpaper upload formats, empty files, and max size limits", () => {
    expect(validateWallpaperFile({ name: "ok.png", type: "image/png", size: 1024 })).toBeNull();
    expect(validateWallpaperFile({ name: "ok.webp", type: "image/webp", size: 2048 })).toBeNull();
    expect(validateWallpaperFile({ name: "bad.svg", type: "image/svg+xml", size: 512 })).toMatch(/Unsupported image format/);
    expect(validateWallpaperFile({ name: "bad.txt", type: "text/plain", size: 100 })).toMatch(/Unsupported image format/);
    expect(validateWallpaperFile({ name: "empty.png", type: "image/png", size: 0 })).toMatch(/empty/);
    expect(validateWallpaperFile({ name: "huge.jpg", type: "image/jpeg", size: MAX_WALLPAPER_BYTES + 1 })).toMatch(/too large/);
  });

  it("parses custom wallpaper ids accurately", () => {
    expect(isCustomWallpaperId("custom:wp-123")).toBe(true);
    expect(isCustomWallpaperId("silicon")).toBe(false);
    expect(customWallpaperKey("custom:wp-123")).toBe("wp-123");
    expect(customWallpaperKey("wp-123")).toBe("wp-123");
  });
});
