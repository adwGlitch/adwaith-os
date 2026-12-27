export type AppCategory = "core" | "portfolio" | "utilities" | "games" | "system" | "hidden";

export type SnapZone = "none" | "left" | "right" | "fullscreen";

export type IconSize = "sm" | "md" | "lg";

export interface DesktopIconPosition {
  col: number;
  row: number;
}

export interface DesktopShortcutItem {
  id: string;
  label: string;
  icon: string;
  target: string;
  kind: "folder" | "shortcut";
}

export interface DesktopConfig {
  iconSize: IconSize;
  showIcons: boolean;
  positions: Record<string, DesktopIconPosition>;
  customShortcuts: DesktopShortcutItem[];
}

export interface NotificationRecord {
  id: number;
  title: string;
  body: string;
  actionLabel?: string;
  createdAt: number;
  read: boolean;
}
