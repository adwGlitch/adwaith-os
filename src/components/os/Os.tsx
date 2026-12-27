"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import type { SiteStats } from "@/lib/github-stats";
import { PREF_KEYS, isPageReload, isSessionPoweredOn, setSessionPoweredOn, usePref } from "@/lib/prefs";
import { readSettings } from "@/lib/settings/store";
import { readSavedSession, saveSessionFromWindows } from "@/lib/session/store";
import { useKonami } from "@/lib/konami";
import { playSound } from "@/lib/sound";
import { osName } from "@/lib/site";
import { INITIAL_POWER_PHASE, powerReducer } from "@/lib/power/state-machine";
import { featuredProjects, visibleProjects } from "@/data/projects";
import { WindowManagerProvider, useActiveId, useWm, useWmState } from "./WindowManager";
import { SiteStatsProvider } from "./SiteContext";
import { DialogHost, useDialog } from "./DialogHost";
import { Desktop } from "./Desktop";
import { WindowLayer } from "./WindowLayer";
import { Taskbar } from "./Taskbar";
import { StartMenu } from "./StartMenu";
import { PowerOffScreen } from "./PowerOffScreen";
import { BootScreen } from "./BootScreen";
import { NotificationToast, type DesktopNotification } from "./NotificationToast";
import { RunDialog } from "./RunDialog";
import { SettingsSync } from "./SettingsSync";
import { LockScreen } from "./LockScreen";
import { Bsod, EFFECT_EVENT, MatrixRain, type EffectName } from "./Effects";

interface OsProps {
  /** Window to open on load: an app id or `project:<slug>` */
  initialTarget?: string;
  stats: SiteStats;
}

const RANDOM_TIPS = [
  {
    title: "Desktop Tip",
    body: "Right-click anywhere on the desktop to switch between 4 custom wallpapers or toggle CRT scanlines.",
    actionLabel: "Open SYSTEM_INFO",
    target: "sysinfo",
  },
  {
    title: "Shell Tip",
    body: "Try running `neofetch`, `projects`, `skills`, or `snake` inside TERMINAL.exe.",
    actionLabel: "Open TERMINAL",
    target: "terminal",
  },
  {
    title: "Shortcut Tip",
    body: "Press Ctrl+K anytime to open the classic Run… launcher, or double-click any project in PROJECTS.exe.",
    actionLabel: "Open PROJECTS",
    target: "projects",
  },
  {
    title: "Hardware Secret",
    body: "Check inside the Recycle Bin or try the classic ↑ ↑ ↓ ↓ ← → ← → B A sequence on the desktop.",
    actionLabel: "Open Recycle Bin",
    target: "recycle",
  },
];

export function Os({ initialTarget, stats }: OsProps) {
  return (
    <SiteStatsProvider stats={stats}>
      <WindowManagerProvider>
        <DialogHost>
          <OsShell initialTarget={initialTarget} />
        </DialogHost>
      </WindowManagerProvider>
    </SiteStatsProvider>
  );
}

function OsShell({ initialTarget }: { initialTarget?: string }) {
  const { open, close, closeAll, minimizeAll, cycleFocus, snap } = useWm();
  const wmState = useWmState();
  const activeWinId = useActiveId();
  const showDialog = useDialog();
  const [crt] = usePref(PREF_KEYS.crt, "on");
  const [tips, setTips] = usePref(PREF_KEYS.tips, "1");
  const [phase, dispatch] = useReducer(powerReducer, INITIAL_POWER_PHASE);
  const [startOpen, setStartOpen] = useState(false);
  const [runOpen, setRunOpen] = useState(false);
  const [locked, setLocked] = useState(false);
  const [effect, setEffect] = useState<Exclude<EffectName, "shutdown" | "restart"> | null>(null);
  const [toasts, setToasts] = useState<DesktopNotification[]>([]);

  const openedInitial = useRef(false);
  const coldBooted = useRef(false);
  const welcomed = useRef(false);
  const toastId = useRef(0);
  const tipIndex = useRef(0);

  const pushToast = useCallback(
    (title: string, body: string, actionLabel?: string, onAction?: () => void) => {
      const s = readSettings();
      if (!s.notificationsEnabled || s.dnd) return;
      const id = ++toastId.current;
      playSound("notify");
      const shownBody = s.notificationPreviews ? body : "New notification (previews hidden)";
      setToasts((prev) => [...prev.slice(-1), { id, title, body: shownBody, actionLabel, onAction }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 9000);
    },
    [],
  );

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Resume RUNNING during same-session navigation (or ?skipboot),
  // but return to POWERED_OFF when the user explicitly refreshes the browser tab.
  useEffect(() => {
    const skip = new URLSearchParams(window.location.search).has("skipboot");
    if (skip) {
      setSessionPoweredOn(true);
      dispatch({ type: "HYDRATE_RUNNING" });
      return;
    }
    if (isPageReload()) {
      setSessionPoweredOn(false);
      return;
    }
    if (isSessionPoweredOn()) {
      setSessionPoweredOn(true);
      dispatch({ type: "HYDRATE_RUNNING" });
    }
  }, []);

  useEffect(() => {
    const prefetch = () => {
      void import("@/components/apps/WelcomeApp");
      if (initialTarget?.startsWith("project:")) void import("@/components/apps/ProjectWindow");
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(prefetch);
    else window.setTimeout(prefetch, 200);
  }, [initialTarget]);

  // POWERING_ON hardware detent & CRT wake flash transition -> POST
  useEffect(() => {
    if (phase !== "POWERING_ON") return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = window.setTimeout(
      () => dispatch({ type: "POWER_EFFECT_DONE" }),
      reduce ? 120 : 520,
    );
    return () => window.clearTimeout(t);
  }, [phase]);

  // Transition into RUNNING desktop workspace
  useEffect(() => {
    if (phase !== "RUNNING") return;
    setSessionPoweredOn(true);
    if (!openedInitial.current) {
      openedInitial.current = true;
      const settings = readSettings();
      const saved = !initialTarget && settings.restorePreviousSession ? readSavedSession() : null;
      if (saved && saved.windows.length > 0) {
        for (const w of saved.windows) {
          open(w.id.startsWith("project:") ? w.id : w.appId, w.props);
        }
      } else if (!open(initialTarget ?? "welcome")) {
        open("welcome");
      }
    }
    if (coldBooted.current && !welcomed.current && tips === "1") {
      welcomed.current = true;
      coldBooted.current = false;
      const t = window.setTimeout(() => {
        pushToast(
          `Welcome to ${osName}`,
          "Desktop initialized. Double-click icons to open apps, or right-click to customize.",
          "Open PROJECTS.exe",
          () => open("projects"),
        );
      }, 150);
      return () => window.clearTimeout(t);
    }
  }, [initialTarget, open, phase, pushToast, tips]);

  const executePowerOff = useCallback(
    (kind: "SHUTDOWN" | "RESTART") => {
      saveSessionFromWindows(wmState.windows);
      setStartOpen(false);
      setRunOpen(false);
      setLocked(false);
      setEffect(null);
      closeAll();
      setToasts([]);
      openedInitial.current = false;
      welcomed.current = false;
      coldBooted.current = false;
      setSessionPoweredOn(false);
      playSound("shutdown");
      dispatch({ type: kind });
    },
    [closeAll, wmState.windows],
  );

  const requestRestart = useCallback(() => {
    showDialog({
      title: `Restart ${osName}`,
      icon: "computer",
      heading: `Restart ${osName}?`,
      message: "This closes open windows and returns the workstation to the powered-off state.",
      buttons: [
        {
          label: "Restart",
          primary: true,
          onClick: () => executePowerOff("RESTART"),
        },
        { label: "Cancel" },
      ],
    });
  }, [executePowerOff, showDialog]);

  const requestShutdown = useCallback(() => {
    showDialog({
      title: `Shut down ${osName}`,
      icon: "power",
      heading: `Shut down ${osName}?`,
      message: "Close open windows and power off the ADWAITH.OS workstation?",
      buttons: [
        {
          label: "Shut Down",
          primary: true,
          onClick: () => executePowerOff("SHUTDOWN"),
        },
        { label: "Cancel" },
      ],
    });
  }, [executePowerOff, showDialog]);

  useEffect(() => {
    const onEffect = (e: Event) => {
      const name = (e as CustomEvent<EffectName>).detail;
      if (name === "shutdown") requestShutdown();
      else if (name === "restart") requestRestart();
      else setEffect(name);
    };
    window.addEventListener(EFFECT_EVENT, onEffect);
    return () => window.removeEventListener(EFFECT_EVENT, onEffect);
  }, [requestRestart, requestShutdown]);

  // Desktop keyboard shortcuts only while OS is running (avoid hijacking native browser Ctrl+W / Alt+Tab when unneeded)
  useEffect(() => {
    if (phase !== "RUNNING") return;
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && key === "k") {
        e.preventDefault();
        setRunOpen((v) => !v);
      } else if (e.ctrlKey && e.shiftKey && key === "escape") {
        e.preventDefault();
        open("taskmgr");
      } else if (e.altKey && (key === "m" || key === "d")) {
        e.preventDefault();
        minimizeAll();
      } else if (e.altKey && key === "e") {
        e.preventDefault();
        open("projects");
      } else if (e.altKey && key === "w" && activeWinId) {
        e.preventDefault();
        close(activeWinId);
      } else if (e.altKey && key === "tab") {
        e.preventDefault();
        cycleFocus(e.shiftKey ? -1 : 1);
      } else if (e.altKey && key === "arrowleft" && activeWinId) {
        e.preventDefault();
        snap(activeWinId, "left");
      } else if (e.altKey && key === "arrowright" && activeWinId) {
        e.preventDefault();
        snap(activeWinId, "right");
      } else if (e.key === "Escape") {
        if (runOpen) setRunOpen(false);
        else if (startOpen) setStartOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeWinId, close, cycleFocus, minimizeAll, open, phase, runOpen, snap, startOpen]);

  useKonami(
    useCallback(() => {
      if (phase !== "RUNNING") return;
      setEffect("matrix");
      open("hidden");
    }, [open, phase]),
  );

  // Tasteful occasional tip notification while exploring (only when RUNNING & enabled)
  useEffect(() => {
    if (phase !== "RUNNING" || tips !== "1") return;
    const t = window.setTimeout(() => {
      const tip = RANDOM_TIPS[tipIndex.current % RANDOM_TIPS.length];
      tipIndex.current += 1;
      pushToast(tip.title, tip.body, tip.actionLabel, () => open(tip.target));
    }, 45_000);
    return () => window.clearTimeout(t);
  }, [open, phase, pushToast, tips]);

  // /?start=1 opens Start Menu on arrival once RUNNING
  useEffect(() => {
    if (phase !== "RUNNING") return;
    if (new URLSearchParams(window.location.search).has("start")) {
      const t = window.setTimeout(() => setStartOpen(true), 0);
      return () => window.clearTimeout(t);
    }
  }, [phase]);

  const handlePowerOn = useCallback(() => {
    coldBooted.current = true;
    playSound("poweron");
    dispatch({ type: "POWER_PRESS" });
  }, []);

  const closeEffect = useCallback(() => setEffect(null), []);
  const closeStart = useCallback(() => setStartOpen(false), []);

  const showRandomTip = useCallback(() => {
    const tip = RANDOM_TIPS[tipIndex.current % RANDOM_TIPS.length];
    tipIndex.current += 1;
    pushToast(tip.title, tip.body, tip.actionLabel, () => open(tip.target));
  }, [open, pushToast]);

  return (
    <div
      className="os-root"
      role="region"
      aria-label={`${osName} desktop`}
      data-crt={crt}
      data-power={phase}
      data-testid="os-root"
    >
      <SettingsSync />
      {phase === "RUNNING" && (
        <>
          <Desktop
            onNotify={pushToast}
            onOpenRun={() => setRunOpen(true)}
            onRestart={requestRestart}
            onShutdown={requestShutdown}
          />
          <div className="m-status" aria-hidden="true">
            <span>
              ADWAITH<span style={{ color: "#7dd3a6" }}>.OS</span>
            </span>
            <span>{featuredProjects.length} featured · @adwGlitch</span>
          </div>
          <WindowLayer />
          <Taskbar
            startOpen={startOpen}
            onToggleStart={() => setStartOpen((v) => !v)}
            onOpenRun={() => setRunOpen(true)}
            onShowTip={showRandomTip}
            notifications={toasts}
            onClearNotifications={() => setToasts([])}
            onRestart={requestRestart}
            onShutdown={requestShutdown}
          />
          {startOpen && (
            <StartMenu
              onClose={closeStart}
              onLock={() => setLocked(true)}
              onRestart={requestRestart}
              onShutdown={requestShutdown}
              onOpenRun={() => setRunOpen(true)}
            />
          )}
          {runOpen && <RunDialog onOpen={open} onClose={() => setRunOpen(false)} />}

          <NotificationToast
            items={toasts}
            onDismiss={dismissToast}
            onMuteTips={() => setTips("0")}
          />

          {effect === "bsod" && <Bsod onClose={closeEffect} />}
          {effect === "matrix" && <MatrixRain onClose={closeEffect} />}
          {locked && <LockScreen onUnlock={() => setLocked(false)} />}
        </>
      )}

      {(phase === "POWERED_OFF" || phase === "POWERING_ON") && (
        <PowerOffScreen phase={phase} onPowerOn={handlePowerOn} />
      )}

      {(phase === "POST" || phase === "KERNEL_LOADING" || phase === "DESKTOP_STARTING") && (
        <BootScreen
          phase={phase}
          projectCount={visibleProjects.length}
          onAdvance={dispatch}
        />
      )}
    </div>
  );
}
