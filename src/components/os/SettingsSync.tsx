"use client";

import { useEffect } from "react";
import { useSettings } from "@/lib/settings/store";

const TASKBAR_HEIGHT: Record<"compact" | "normal" | "large", string> = {
  compact: "34px",
  normal: "40px",
  large: "48px",
};

/**
 * Synchronizes centralized OS settings onto `document.documentElement` CSS tokens
 * and data attributes so every open window & component updates instantaneously.
 */
export function SettingsSync() {
  const [s] = useSettings();

  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia("(prefers-color-scheme: light)");

    const applyTheme = () => {
      const effective = s.theme === "system" ? (mq.matches ? "light" : "dark") : s.theme;
      root.dataset.theme = effective;
    };

    applyTheme();
    mq.addEventListener("change", applyTheme);

    root.style.setProperty("--os-accent", s.accentColor);
    root.style.setProperty("--os-radius", `${s.cornerRadius}px`);
    root.style.setProperty("--os-font-scale", String(s.fontSizeScale));
    root.style.setProperty("--os-ui-scale", String(s.uiScale));
    root.style.setProperty("--os-win-opacity", String(s.windowTransparency));
    root.style.setProperty("--os-win-blur", s.windowBlur ? "blur(8px)" : "none");
    root.style.setProperty("--tb-h", TASKBAR_HEIGHT[s.taskbarSize]);

    root.dataset.taskbarPos = s.taskbarPosition;
    root.dataset.taskbarAutohide = s.taskbarAutoHide ? "on" : "off";
    root.dataset.highContrast = s.highContrast ? "on" : "off";
    root.dataset.focusRings = s.strongFocusRings ? "strong" : "subtle";
    root.dataset.reducedMotion = s.reducedMotion || s.animationIntensity === "none" ? "on" : "off";
    root.dataset.animIntensity = s.animationIntensity;
    root.dataset.borderIntensity = s.borderIntensity;
    root.dataset.deskLabels = s.showDesktopLabels ? "on" : "off";

    return () => {
      mq.removeEventListener("change", applyTheme);
    };
  }, [s]);

  return null;
}
