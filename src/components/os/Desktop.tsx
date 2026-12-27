"use client";

import { useCallback, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { DESKTOP_APPS, type AppMeta } from "@/lib/apps-meta";
import type { DesktopIconPosition, DesktopShortcutItem, IconSize } from "@/lib/contracts/os";
import { exploring, profile } from "@/data/profile";
import { PREF_KEYS, usePref } from "@/lib/prefs";
import { playSound } from "@/lib/sound";
import { PixelIcon } from "./PixelIcon";
import { WALLPAPERS, Wallpaper } from "./Wallpaper";
import { ContextMenu, type ContextMenuItem } from "./ContextMenu";
import { useWm, useWmState } from "./WindowManager";
import { useSiteStats } from "./SiteContext";
import { useDialog } from "./DialogHost";

const ICON_CELL: Record<IconSize, { w: number; h: number; art: number }> = {
  sm: { w: 84, h: 86, art: 36 },
  md: { w: 96, h: 100, art: 48 },
  lg: { w: 114, h: 114, art: 58 },
};

function parseJsonPref<T>(raw: string, fallback: T): T {
  try {
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

interface DesktopProps {
  onNotify?: (title: string, body: string, actionLabel?: string, onAction?: () => void) => void;
  onOpenRun?: () => void;
  onRestart?: () => void;
  onShutdown?: () => void;
}

export function Desktop({ onNotify, onOpenRun, onRestart, onShutdown }: DesktopProps) {
  const { open, minimizeAll } = useWm();
  const { viewport } = useWmState();
  const showDialog = useDialog();
  const stats = useSiteStats();
  const gridRef = useRef<HTMLElement>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [refreshFlash, setRefreshFlash] = useState(false);
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number; items: ContextMenuItem[] } | null>(null);
  const [dragging, setDragging] = useState<{ id: string; x: number; y: number } | null>(null);
  const dragRef = useRef<{ id: string; startX: number; startY: number; origX: number; origY: number; moved: boolean } | null>(null);

  const [wallpaper, setWallpaper] = usePref(PREF_KEYS.wallpaper, "silicon");
  const [crt, setCrt] = usePref(PREF_KEYS.crt, "on");
  const [sound, setSound] = usePref(PREF_KEYS.sound, "0");
  const [iconSizeRaw, setIconSize] = usePref(PREF_KEYS.desktopIconSize, "md");
  const [positionsRaw, setPositionsRaw] = usePref(PREF_KEYS.desktopPositions, "{}");
  const [shortcutsRaw, setShortcutsRaw] = usePref(PREF_KEYS.desktopShortcuts, "[]");

  const iconSize: IconSize = iconSizeRaw === "sm" || iconSizeRaw === "lg" ? iconSizeRaw : "md";
  const cell = ICON_CELL[iconSize];
  const savedPositions = useMemo(() => parseJsonPref<Record<string, DesktopIconPosition>>(positionsRaw, {}), [positionsRaw]);
  const customShortcuts = useMemo(() => parseJsonPref<DesktopShortcutItem[]>(shortcutsRaw, []), [shortcutsRaw]);
  const hasCustomPositions = Object.keys(savedPositions).length > 0;

  const closeCtx = useCallback(() => setCtxMenu(null), []);

  const defaultPosition = useCallback(
    (index: number): DesktopIconPosition => {
      const perCol = Math.max(1, Math.floor((Math.max(400, viewport.h) - 40 - 24) / cell.h));
      return { col: Math.floor(index / perCol), row: index % perCol };
    },
    [cell.h, viewport.h],
  );

  const onIconPointerDown = (id: string, index: number) => (e: ReactPointerEvent<HTMLAnchorElement>) => {
    if (viewport.mobile || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const pos = savedPositions[id] ?? defaultPosition(index);
    dragRef.current = {
      id,
      startX: e.clientX,
      startY: e.clientY,
      origX: 12 + pos.col * cell.w,
      origY: 12 + pos.row * cell.h,
      moved: false,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onIconPointerMove = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    d.moved = true;
    setDragging({ id: d.id, x: Math.max(4, d.origX + dx), y: Math.max(4, d.origY + dy) });
  };

  const onIconPointerUp = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    const d = dragRef.current;
    if (!d) return;
    dragRef.current = null;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (!d.moved) return;
    const finalX = Math.max(0, d.origX + (e.clientX - d.startX) - 12);
    const finalY = Math.max(0, d.origY + (e.clientY - d.startY) - 12);
    const maxCol = Math.max(0, Math.floor((viewport.w - cell.w - 16) / cell.w));
    const maxRow = Math.max(0, Math.floor((viewport.h - 40 - cell.h - 16) / cell.h));
    const nextPos: DesktopIconPosition = {
      col: Math.min(maxCol, Math.max(0, Math.round(finalX / cell.w))),
      row: Math.min(maxRow, Math.max(0, Math.round(finalY / cell.h))),
    };
    const nextMap = { ...savedPositions, [d.id]: nextPos };
    setPositionsRaw(JSON.stringify(nextMap));
    setDragging(null);
    playSound("click");
  };

  const addShortcut = useCallback(
    (kind: "folder" | "shortcut") => {
      const id = `custom-${Date.now()}`;
      const label =
        kind === "folder"
          ? `New Folder ${customShortcuts.filter((s) => s.kind === "folder").length + 1}`
          : `PROJECTS Shortcut`;
      const item: DesktopShortcutItem = {
        id,
        label,
        icon: kind === "folder" ? "folder" : "rocket",
        target: kind === "folder" ? "projects" : "terminal",
        kind,
      };
      setShortcutsRaw(JSON.stringify([...customShortcuts, item]));
      onNotify?.(kind === "folder" ? "Folder created" : "Shortcut created", `Added "${label}" to your desktop.`);
      playSound("open");
    },
    [customShortcuts, onNotify, setShortcutsRaw],
  );

  const removeShortcut = useCallback(
    (id: string) => {
      setShortcutsRaw(JSON.stringify(customShortcuts.filter((s) => s.id !== id)));
      const next = { ...savedPositions };
      delete next[id];
      setPositionsRaw(JSON.stringify(next));
      playSound("close");
    },
    [customShortcuts, savedPositions, setPositionsRaw, setShortcutsRaw],
  );

  const onIconClick = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    // Allow Ctrl/Cmd/middle-click to open the deep link URL in a new tab.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    setCtxMenu(null);
    // Mobile app launcher opens immediately on single tap; desktop uses single-click select + double-click open.
    if (viewport.mobile) {
      open(id);
      return;
    }
    setSelectedId(id);
    playSound("click");
  };

  const onIconDoubleClick = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    e.stopPropagation();
    setSelectedId(id);
    open(id);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const icons = [...(gridRef.current?.querySelectorAll<HTMLElement>("a.desk-icon") ?? [])];
    const i = icons.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const id = icons[i].dataset.appId;
      if (id) open(id);
      return;
    }

    const keys = ["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const perCol = Math.max(1, Math.floor((window.innerHeight - 40 - 24) / 104));
    let n = i;
    if (e.key === "ArrowDown") n = i + 1;
    if (e.key === "ArrowUp") n = i - 1;
    if (e.key === "ArrowRight") n = viewport.mobile ? i + 1 : i + perCol;
    if (e.key === "ArrowLeft") n = viewport.mobile ? i - 1 : i - perCol;
    if (e.key === "Home") n = 0;
    if (e.key === "End") n = icons.length - 1;
    const target = icons[Math.min(icons.length - 1, Math.max(0, n))];
    if (target) {
      target.focus();
      setSelectedId(target.dataset.appId ?? null);
    }
  };

  const onDesktopContextMenu = (e: MouseEvent<HTMLDivElement>) => {
    if (viewport.mobile) return;
    e.preventDefault();
    setSelectedId(null);
    const wpItems: ContextMenuItem[] = WALLPAPERS.map((w, idx) => ({
      id: `wp-${w.id}`,
      label: `Wallpaper: ${w.label}`,
      checked: wallpaper === w.id,
      separatorBefore: idx === 0,
      onSelect: () => {
        setWallpaper(w.id);
        onNotify?.("Desktop Wallpaper", `Switched theme to ${w.label}.`);
      },
    }));

    setCtxMenu({
      x: e.clientX,
      y: e.clientY,
      items: [
        { id: "ctx-welcome", label: "Open WELCOME.exe", onSelect: () => open("welcome") },
        { id: "ctx-projects", label: "Open PROJECTS.exe", onSelect: () => open("projects") },
        { id: "ctx-terminal", label: "Open TERMINAL.exe", onSelect: () => open("terminal") },
        ...(onOpenRun ? [{ id: "ctx-run", label: "Run Application…", onSelect: onOpenRun }] : []),
        { id: "ctx-new-folder", label: "New Folder", separatorBefore: true, onSelect: () => addShortcut("folder") },
        { id: "ctx-new-shortcut", label: "New Shortcut", onSelect: () => addShortcut("shortcut") },
        {
          id: "ctx-size-sm",
          label: "Icon Size: Small",
          checked: iconSize === "sm",
          separatorBefore: true,
          onSelect: () => setIconSize("sm"),
        },
        {
          id: "ctx-size-md",
          label: "Icon Size: Medium",
          checked: iconSize === "md",
          onSelect: () => setIconSize("md"),
        },
        {
          id: "ctx-size-lg",
          label: "Icon Size: Large",
          checked: iconSize === "lg",
          onSelect: () => setIconSize("lg"),
        },
        {
          id: "ctx-align",
          label: "Align Icons to Grid",
          onSelect: () => {
            setPositionsRaw("{}");
            onNotify?.("Desktop", "Icons aligned back to the default grid.");
            playSound("click");
          },
        },
        {
          id: "ctx-personalize",
          label: "Personalize…",
          separatorBefore: true,
          onSelect: () => open("settings", { tab: "personalization" }),
        },
        {
          id: "ctx-change-wp",
          label: "Change Wallpaper…",
          onSelect: () => open("settings", { tab: "personalization" }),
        },
        {
          id: "ctx-display",
          label: "Display Settings…",
          onSelect: () => open("settings", { tab: "display" }),
        },
        ...wpItems,
        {
          id: "ctx-crt",
          label: "CRT Scanlines",
          checked: crt === "on",
          separatorBefore: true,
          onSelect: () => setCrt(crt === "on" ? "off" : "on"),
        },
        {
          id: "ctx-sound",
          label: "UI Sound Effects",
          checked: sound === "1",
          onSelect: () => {
            const next = sound === "1" ? "0" : "1";
            setSound(next);
            if (next === "1") playSound("open", true);
          },
        },
        {
          id: "ctx-refresh",
          label: "Refresh Desktop",
          separatorBefore: true,
          onSelect: () => {
            setRefreshFlash(true);
            window.setTimeout(() => setRefreshFlash(false), 120);
            playSound("click");
          },
        },
        {
          id: "ctx-min",
          label: "Minimize All Windows",
          onSelect: minimizeAll,
        },
        {
          id: "ctx-props",
          label: "Properties (SYSTEM_INFO.exe)",
          separatorBefore: true,
          onSelect: () => open("sysinfo"),
        },
        ...(onRestart ? [{ id: "ctx-restart", label: "Restart ADWAITH.OS…", separatorBefore: true, onSelect: onRestart }] : []),
        ...(onShutdown ? [{ id: "ctx-shutdown", label: "Shut Down ADWAITH.OS…", onSelect: onShutdown }] : []),
      ],
    });
  };

  const onIconContextMenu = (app: AppMeta) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (viewport.mobile) return;
    e.preventDefault();
    e.stopPropagation();
    setSelectedId(app.id);
    setCtxMenu({
      x: e.clientX,
      y: e.clientY,
      items: [
        { id: "open", label: `Open ${app.desktop?.label ?? app.title}`, onSelect: () => open(app.id) },
        {
          id: "new-tab",
          label: "Open in New Tab",
          onSelect: () => window.open(`/${app.path}`, "_blank", "noopener"),
        },
        {
          id: "props",
          label: "Properties",
          separatorBefore: true,
          onSelect: () =>
            showDialog({
              title: `${app.title} Properties`,
              icon: app.icon,
              heading: app.title,
              message: (
                <>
                  <p className="m-0">{app.blurb}</p>
                  <p className="mb-0 mt-2 text-[12.5px]">Direct URL: /{app.path}</p>
                </>
              ),
            }),
        },
      ],
    });
  };

  return (
    <div
      className="absolute inset-0"
      id="desktop"
      onClick={() => {
        setSelectedId(null);
        setCtxMenu(null);
      }}
      onContextMenu={onDesktopContextMenu}
    >
      <Wallpaper />
      <nav
        ref={gridRef}
        className="desk-icons"
        aria-label="Desktop applications"
        onKeyDown={onKeyDown}
        data-icon-size={iconSize}
        style={{
          ...(refreshFlash ? { opacity: 0.4 } : undefined),
          ...(!viewport.mobile && hasCustomPositions ? { position: "relative", display: "block", width: "100%", height: "100%" } : undefined),
        }}
      >
        {DESKTOP_APPS.map((app, index) => {
          const pos = savedPositions[app.id] ?? defaultPosition(index);
          const isDrag = dragging?.id === app.id;
          const posStyle =
            !viewport.mobile && (hasCustomPositions || isDrag)
              ? {
                  position: "absolute" as const,
                  left: isDrag ? dragging.x : 12 + pos.col * cell.w,
                  top: isDrag ? dragging.y : 12 + pos.row * cell.h,
                  width: cell.w - 4,
                  zIndex: isDrag ? 40 : undefined,
                  opacity: isDrag ? 0.85 : undefined,
                }
              : !viewport.mobile
                ? { width: cell.w - 4 }
                : undefined;

          return (
            <a
              key={app.id}
              href={`/${app.path}`}
              className="desk-icon"
              aria-label={app.desktop?.label}
              data-app-id={app.id}
              data-selected={selectedId === app.id ? "true" : undefined}
              data-hero={app.desktop?.hero ? "true" : undefined}
              style={posStyle}
              draggable={false}
              onPointerDown={onIconPointerDown(app.id, index)}
              onPointerMove={onIconPointerMove}
              onPointerUp={onIconPointerUp}
              onPointerCancel={onIconPointerUp}
              onClick={onIconClick(app.id)}
              onDoubleClick={onIconDoubleClick(app.id)}
              onContextMenu={onIconContextMenu(app)}
              title={`${app.blurb} (double-click to open, drag to move)`}
            >
              <PixelIcon name={app.icon} size={viewport.mobile ? 48 : cell.art} className="desk-icon-art" />
              <span className="desk-icon-label">
                {app.desktop?.label?.endsWith(".exe") ? (
                  <>
                    {app.desktop.label.slice(0, -4)}
                    <span className="desk-icon-ext">.exe</span>
                  </>
                ) : (
                  app.desktop?.label
                )}
              </span>
            </a>
          );
        })}

        {customShortcuts.map((sc, sIdx) => {
          const idx = DESKTOP_APPS.length + sIdx;
          const pos = savedPositions[sc.id] ?? defaultPosition(idx);
          const isDrag = dragging?.id === sc.id;
          const posStyle =
            !viewport.mobile && (hasCustomPositions || isDrag)
              ? {
                  position: "absolute" as const,
                  left: isDrag ? dragging.x : 12 + pos.col * cell.w,
                  top: isDrag ? dragging.y : 12 + pos.row * cell.h,
                  width: cell.w - 4,
                  zIndex: isDrag ? 40 : undefined,
                }
              : !viewport.mobile
                ? { width: cell.w - 4 }
                : undefined;
          return (
            <button
              key={sc.id}
              type="button"
              className="desk-icon"
              data-app-id={sc.id}
              data-selected={selectedId === sc.id ? "true" : undefined}
              style={posStyle}
              onPointerDown={onIconPointerDown(sc.id, idx) as unknown as React.PointerEventHandler<HTMLButtonElement>}
              onPointerMove={onIconPointerMove as unknown as React.PointerEventHandler<HTMLButtonElement>}
              onPointerUp={onIconPointerUp as unknown as React.PointerEventHandler<HTMLButtonElement>}
              onClick={(e) => {
                e.stopPropagation();
                if (viewport.mobile) open(sc.target);
                else setSelectedId(sc.id);
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                open(sc.target);
              }}
              onContextMenu={(e) => {
                if (viewport.mobile) return;
                e.preventDefault();
                e.stopPropagation();
                setCtxMenu({
                  x: e.clientX,
                  y: e.clientY,
                  items: [
                    { id: "sc-open", label: `Open ${sc.label}`, onSelect: () => open(sc.target) },
                    { id: "sc-del", label: "Remove from Desktop", separatorBefore: true, onSelect: () => removeShortcut(sc.id) },
                  ],
                });
              }}
            >
              <PixelIcon name={sc.icon} size={viewport.mobile ? 48 : cell.art} className="desk-icon-art" />
              <span className="desk-icon-label">{sc.label}</span>
            </button>
          );
        })}
      </nav>

      <aside className="now-building" aria-label="Focus & engineering areas">
        <div className="win-title" style={{ background: "var(--title-inactive)", height: 22, fontSize: 13 }}>
          <PixelIcon name="gear" size={14} />
          <span className="win-title-text">ADWAITH.SYS</span>
        </div>
        <div className="p-2.5">
          <p className="m-0 text-[12px] font-semibold text-[var(--c-navy)]">{profile.name}</p>
          <p className="m-0 mb-2 text-[11.5px] leading-snug text-[var(--c-ink-2)]">
            {profile.leadership.map((l) => l.title).join(" · ")}
          </p>
          <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
            {exploring.map((x) => (
              <li key={x.key}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    open("projects", { tab: "featured", tag: x.key });
                  }}
                >
                  {x.label}
                </button>
              </li>
            ))}
          </ul>
          <p className="m-0 mt-2 text-[11.5px] text-[var(--c-ink-2)]">
            @{profile.github.user} · {stats.originalRepos} public repos
          </p>
        </div>
      </aside>

      {ctxMenu && <ContextMenu x={ctxMenu.x} y={ctxMenu.y} items={ctxMenu.items} onClose={closeCtx} />}
    </div>
  );
}
