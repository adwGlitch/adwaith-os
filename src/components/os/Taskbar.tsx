"use client";

import { useEffect, useState } from "react";
import { PixelIcon } from "./PixelIcon";
import { useActiveId, useWm, useWmState } from "./WindowManager";
import { WALLPAPERS } from "./Wallpaper";
import { PREF_KEYS, usePref } from "@/lib/prefs";
import { useSettings } from "@/lib/settings/store";
import { playSound } from "@/lib/sound";
import type { DesktopNotification } from "./NotificationToast";
import { MobileAppSwitcher } from "./MobileAppSwitcher";

function ClockAndDate() {
  const [text, setText] = useState<{ time: string; date: string; full: string }>({
    time: "",
    date: "",
    full: "Clock",
  });
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setText({
        time: d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        date: d.toLocaleDateString([], { day: "2-digit", month: "short" }),
        full: d.toLocaleString([], { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
      });
    };
    tick();
    const id = window.setInterval(tick, 20_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span title={text.full} className="whitespace-nowrap" suppressHydrationWarning>
      {text.time ? `${text.time} · ${text.date}` : "\u00A0\u00A0\u00A0\u00A0\u00A0"}
    </span>
  );
}

interface TaskbarProps {
  startOpen: boolean;
  onToggleStart: () => void;
  onOpenRun?: () => void;
  onShowTip?: () => void;
  notifications?: DesktopNotification[];
  onClearNotifications?: () => void;
  onRestart?: () => void;
  onShutdown?: () => void;
}

export function Taskbar({
  startOpen,
  onToggleStart,
  onOpenRun,
  onShowTip,
  notifications = [],
  onClearNotifications,
  onRestart,
  onShutdown,
}: TaskbarProps) {
  const state = useWmState();
  const activeId = useActiveId();
  const { taskbar, minimizeAll, open } = useWm();
  const [sound, setSound] = usePref(PREF_KEYS.sound, "0");
  const [crt, setCrt] = usePref(PREF_KEYS.crt, "on");
  const [wallpaper, setWallpaper] = usePref(PREF_KEYS.wallpaper, "silicon");
  const [settings] = useSettings();
  const [panel, setPanel] = useState<"notif" | "quick" | null>(null);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanel(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel]);

  const wins = Object.values(state.windows).sort((a, b) => a.openedAt - b.openedAt);

  return (
    <>
    <div className="taskbar" role="toolbar" aria-label="Taskbar">
      <button
        type="button"
        id="start-button"
        className="btn start-btn m-dock-btn"
        aria-label="Start"
        aria-haspopup="menu"
        aria-expanded={startOpen}
        onClick={() => {
          setPanel(null);
          setSwitcherOpen(false);
          onToggleStart();
        }}
        data-pressed={startOpen}
      >
        <PixelIcon name="chip" size={20} />
        <span className="m-dock-label">Start</span>
      </button>

      <span className="task-sep hidden md:block" aria-hidden="true" />

      <div className="flex flex-1 items-center justify-around gap-1 md:flex-none md:justify-start" role="group" aria-label="Quick launch">
        {onOpenRun && settings.showTaskbarSearch && (
          <button
            type="button"
            className="tray-btn hidden md:grid"
            aria-label="Search & Run (Ctrl+K)"
            title="Search & Run (Ctrl+K)"
            onClick={onOpenRun}
          >
            <PixelIcon name="search" size={16} />
          </button>
        )}
        <button
          type="button"
          className="tray-btn m-dock-btn"
          aria-label="Show desktop"
          title="Show desktop / App Launcher (Alt+M)"
          onClick={() => {
            setSwitcherOpen(false);
            setPanel(null);
            minimizeAll();
          }}
        >
          <PixelIcon name="computer" size={20} />
          <span className="m-dock-tiny md:hidden">Home</span>
        </button>
        <button
          type="button"
          className="tray-btn m-dock-btn"
          aria-label="Open PROJECTS.exe"
          title="PROJECTS.exe (Alt+E)"
          onClick={() => {
            setSwitcherOpen(false);
            open("projects");
          }}
        >
          <PixelIcon name="folder" size={20} />
          <span className="m-dock-tiny md:hidden">Projects</span>
        </button>
        <button
          type="button"
          className="tray-btn m-dock-btn md:hidden"
          aria-label="Open GAMES.exe"
          title="GAMES.exe"
          onClick={() => {
            setSwitcherOpen(false);
            open("games");
          }}
        >
          <PixelIcon name="game" size={20} />
          <span className="m-dock-tiny">Games</span>
        </button>
        <button
          type="button"
          className="tray-btn hidden md:grid"
          aria-label="Open TERMINAL.exe"
          title="TERMINAL.exe"
          onClick={() => open("terminal")}
        >
          <PixelIcon name="terminal" size={20} />
        </button>
        <button
          type="button"
          className="tray-btn m-dock-btn relative md:hidden"
          aria-label={`Open apps switcher (${wins.length})`}
          aria-expanded={switcherOpen}
          title="Open apps"
          onClick={() => {
            setPanel(null);
            setSwitcherOpen((v) => !v);
          }}
        >
          <PixelIcon name="layers" size={20} />
          {wins.length > 0 && (
            <span className="m-dock-badge" aria-hidden="true">
              {wins.length > 9 ? "9+" : wins.length}
            </span>
          )}
          <span className="m-dock-tiny">Apps</span>
        </button>
      </div>

      <span className="task-sep hidden md:block" aria-hidden="true" />

      <div className="scroll-retro hidden min-w-0 flex-1 items-center gap-1 overflow-x-auto md:flex" role="group" aria-label="Open windows">
        {wins.map((w) => (
          <button
            key={w.id}
            type="button"
            className="task-btn"
            aria-pressed={activeId === w.id}
            data-min={w.minimized ? "true" : undefined}
            onClick={() => taskbar(w.id)}
            title={w.title + (w.minimized ? " (minimized)" : "")}
          >
            <PixelIcon name={w.icon} size={16} />
            <span>{w.title}</span>
          </button>
        ))}
      </div>

      <div className="tray relative" role="group" aria-label="System tray">
        <button
          type="button"
          className="tray-btn hidden md:grid"
          aria-label="Quick settings"
          aria-expanded={panel === "quick"}
          title="Quick settings"
          onClick={() => setPanel((p) => (p === "quick" ? null : "quick"))}
        >
          <PixelIcon name="gear" size={16} />
        </button>
        <button
          type="button"
          className="tray-btn relative hidden md:grid"
          aria-label="Notification center"
          aria-expanded={panel === "notif"}
          title="Notification center"
          onClick={() => setPanel((p) => (p === "notif" ? null : "notif"))}
        >
          <PixelIcon name="bell" size={16} />
          {notifications.length > 0 && settings.showNotificationBadge && (
            <span
              aria-hidden="true"
              style={{
                position: "absolute",
                top: 2,
                right: 2,
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "var(--os-accent, #4ade80)",
              }}
            />
          )}
        </button>
        <button
          type="button"
          className="tray-btn m-dock-btn"
          aria-pressed={sound === "1"}
          aria-label={sound === "1" ? "Sound on — click to mute" : "Sound off — click to enable UI sounds"}
          title={sound === "1" ? "Sound on" : "Sound off"}
          onClick={() => {
            const next = sound === "1" ? "0" : "1";
            setSound(next);
            if (next === "1") window.setTimeout(() => playSound("open", true), 0);
          }}
        >
          <PixelIcon name={sound === "1" ? "speaker" : "speakerOff"} size={18} />
          <span className="m-dock-tiny md:hidden">{sound === "1" ? "On" : "Mute"}</span>
        </button>
        {settings.showTaskbarClock && (
          <span className="hidden md:inline">
            <ClockAndDate />
          </span>
        )}

        {panel === "notif" && (
          <div
            role="dialog"
            aria-label="Notification center panel"
            className="ctx-menu"
            style={{ right: 0, bottom: "calc(var(--tb-h) + 4px)", left: "auto", top: "auto", width: "min(290px, calc(100vw - 16px))", padding: 8 }}
          >
            <div className="mb-2 flex items-center justify-between">
              <strong className="font-[family-name:var(--font-pixel)] text-[14px]">Notifications</strong>
              <div className="flex gap-1">
                {onShowTip && (
                  <button type="button" className="btn btn-sm" onClick={onShowTip}>
                    Tip
                  </button>
                )}
                {notifications.length > 0 && onClearNotifications && (
                  <button type="button" className="btn btn-sm" onClick={onClearNotifications}>
                    Clear
                  </button>
                )}
              </div>
            </div>
            {notifications.length === 0 ? (
              <p className="m-0 py-2 text-[12px] text-[var(--c-ink-2)]">No active notifications.</p>
            ) : (
              <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                {notifications.map((n) => (
                  <li
                    key={n.id}
                    className="p-2 text-[12px]"
                    style={{ background: "var(--c-paper)", border: "1px solid var(--c-rule)" }}
                  >
                    <p className="m-0 font-semibold">{n.title}</p>
                    <p className="m-0 mt-0.5 text-[var(--c-ink-2)]">{n.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {panel === "quick" && (
          <div
            role="dialog"
            aria-label="Quick settings panel"
            className="ctx-menu"
            style={{ right: 0, bottom: "calc(var(--tb-h) + 4px)", left: "auto", top: "auto", width: "min(250px, calc(100vw - 16px))", padding: 8 }}
          >
            <strong className="mb-2 block font-[family-name:var(--font-pixel)] text-[14px]">Quick Settings</strong>
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                className="btn btn-sm justify-between"
                onClick={() => {
                  const next = sound === "1" ? "0" : "1";
                  setSound(next);
                  if (next === "1") playSound("open", true);
                }}
              >
                <span>UI Sound</span>
                <span>{sound === "1" ? "On" : "Muted"}</span>
              </button>
              <button
                type="button"
                className="btn btn-sm justify-between"
                onClick={() => setCrt(crt === "on" ? "off" : "on")}
              >
                <span>CRT Scanlines</span>
                <span>{crt === "on" ? "On" : "Off"}</span>
              </button>
              <div className="mt-1 grid grid-cols-2 gap-1">
                {WALLPAPERS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    className={`btn btn-sm ${wallpaper === w.id ? "btn-primary" : ""}`}
                    onClick={() => setWallpaper(w.id)}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn btn-sm justify-between"
                onClick={() => {
                  setPanel(null);
                  open("settings");
                }}
              >
                <span>Open Settings…</span>
                <span>⚙</span>
              </button>
              <div className="start-sep my-1" role="separator" />
              <div className="flex gap-1">
                {onRestart && (
                  <button
                    type="button"
                    className="btn btn-sm flex-1"
                    onClick={() => {
                      setPanel(null);
                      onRestart();
                    }}
                  >
                    Restart
                  </button>
                )}
                {onShutdown && (
                  <button
                    type="button"
                    className="btn btn-sm flex-1"
                    onClick={() => {
                      setPanel(null);
                      onShutdown();
                    }}
                  >
                    Shut Down
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
    {switcherOpen && <MobileAppSwitcher onClose={() => setSwitcherOpen(false)} />}
    </>
  );
}
