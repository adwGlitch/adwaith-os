export type ThemeMode = "dark" | "light" | "system";
export type WallpaperFitMode = "fill" | "fit" | "stretch" | "center";
export type TaskbarPosition = "bottom" | "top";
export type TaskbarSize = "compact" | "normal" | "large";
export type AnimationIntensity = "full" | "subtle" | "none";

export interface AccentPreset {
  id: string;
  label: string;
  color: string;
}

export const ACCENT_PRESETS: AccentPreset[] = [
  { id: "adwaith-green", label: "ADWAITH Green", color: "#4ade80" },
  { id: "muted-emerald", label: "Muted Emerald", color: "#7dd3a6" },
  { id: "silicon-blue", label: "Silicon Blue", color: "#60a5fa" },
  { id: "amber-led", label: "Amber LED", color: "#f59e0b" },
  { id: "cobalt-teal", label: "Cobalt Teal", color: "#2dd4bf" },
  { id: "indigo-wire", label: "Indigo Wire", color: "#818cf8" },
];

export interface OsSettings {
  schemaVersion: 1;
  // Appearance & Theme
  theme: ThemeMode;
  accentColor: string;
  windowTransparency: number; // 0.85..1
  windowBlur: boolean;
  cornerRadius: number; // 0..10 px
  borderIntensity: "subtle" | "normal" | "strong";
  // Wallpaper Studio
  wallpaperFit: WallpaperFitMode;
  slideshowEnabled: boolean;
  slideshowIntervalSec: number; // 10..300
  wallpaperCollections: string[];
  // Desktop & Taskbar
  showDesktopLabels: boolean;
  gridSpacing: "compact" | "normal" | "spacious";
  taskbarPosition: TaskbarPosition;
  taskbarSize: TaskbarSize;
  taskbarAutoHide: boolean;
  pinnedApps: string[];
  showTaskbarSearch: boolean;
  showTaskbarClock: boolean;
  showNotificationBadge: boolean;
  // Display
  uiScale: number; // 0.9..1.2
  fontSizeScale: number; // 0.9..1.25
  animationIntensity: AnimationIntensity;
  // Sound
  masterVolume: number; // 0..100
  startupSound: boolean;
  notificationSound: boolean;
  appSounds: Record<string, boolean>;
  // Notifications
  notificationsEnabled: boolean;
  dnd: boolean;
  notificationPreviews: boolean;
  mutedNotificationApps: string[];
  // Accessibility
  reducedMotion: boolean;
  highContrast: boolean;
  strongFocusRings: boolean;
  // Session Manager (M5)
  restorePreviousSession: boolean;
}

export const DEFAULT_SETTINGS: OsSettings = {
  schemaVersion: 1,
  theme: "dark",
  accentColor: "#4ade80",
  windowTransparency: 1,
  windowBlur: false,
  cornerRadius: 0,
  borderIntensity: "normal",
  wallpaperFit: "fill",
  slideshowEnabled: false,
  slideshowIntervalSec: 30,
  wallpaperCollections: ["All", "Custom", "Minimal", "Technical"],
  showDesktopLabels: true,
  gridSpacing: "normal",
  taskbarPosition: "bottom",
  taskbarSize: "normal",
  taskbarAutoHide: false,
  pinnedApps: ["projects", "terminal", "github", "settings"],
  showTaskbarSearch: true,
  showTaskbarClock: true,
  showNotificationBadge: true,
  uiScale: 1,
  fontSizeScale: 1,
  animationIntensity: "full",
  masterVolume: 70,
  startupSound: false,
  notificationSound: true,
  appSounds: {},
  notificationsEnabled: true,
  dnd: false,
  notificationPreviews: true,
  mutedNotificationApps: [],
  reducedMotion: false,
  highContrast: false,
  strongFocusRings: true,
  restorePreviousSession: false,
};
