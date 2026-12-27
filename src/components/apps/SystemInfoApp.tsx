"use client";

import { useSyncExternalStore } from "react";
import { exploring, profile } from "@/data/profile";
import { projects } from "@/data/projects";
import buildInfo from "@/data/build-info.json";
import { osName, osVersion } from "@/lib/site";
import { PREF_KEYS, usePref } from "@/lib/prefs";
import { useWm, useWmState } from "@/components/os/WindowManager";
import { useSiteStats } from "@/components/os/SiteContext";
import { PixelIcon } from "@/components/os/PixelIcon";
import { WALLPAPERS } from "@/components/os/Wallpaper";
import { Pane } from "./common";

const subscribeReduce = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

const emptySubscribe = () => () => {};

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <>
      <dt className="font-semibold">{k}</dt>
      <dd className="m-0">{v}</dd>
    </>
  );
}

export function SystemInfoApp() {
  const { open } = useWm();
  const { viewport } = useWmState();
  const stats = useSiteStats();
  const [sound, setSound] = usePref(PREF_KEYS.sound, "0");
  const [crt, setCrt] = usePref(PREF_KEYS.crt, "on");
  const [tips, setTips] = usePref(PREF_KEYS.tips, "1");
  const [wallpaper, setWallpaper] = usePref(PREF_KEYS.wallpaper, "silicon");
  const [, setBooted] = usePref(PREF_KEYS.booted, "1");

  const reduced = useSyncExternalStore(
    subscribeReduce,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

  const browserInfo = useSyncExternalStore(
    emptySubscribe,
    () => `${navigator.platform || "Web"} · ${navigator.language || "en"} · ${navigator.onLine ? "online" : "offline"}`,
    () => "Browser detection available after mount",
  );
  const userAgentShort = useSyncExternalStore(
    emptySubscribe,
    () => {
      const ua = navigator.userAgent;
      if (ua.includes("Edg/")) return "Microsoft Edge";
      if (ua.includes("Chrome/")) return "Chromium / Chrome";
      if (ua.includes("Firefox/")) return "Mozilla Firefox";
      if (ua.includes("Safari/")) return "Apple Safari";
      return "Standard Web Browser";
    },
    () => "Web Browser",
  );

  return (
    <Pane label="System information">
      <div className="flex items-start gap-3">
        <PixelIcon name="computer" size={48} />
        <div>
          <h1 className="!mb-0 !text-[22px]">{osName} SYSTEM INFORMATION</h1>
          <p className="!mt-0 text-[13px] text-[var(--c-ink-2)]">
            {osName} v{osVersion} — interactive personal operating system portfolio.
          </p>
        </div>
      </div>

      <section className="groupbox" aria-labelledby="si-os">
        <h2 id="si-os" className="groupbox-label !m-0 !text-[13px]">
          Operating system &amp; owner
        </h2>
        <dl className="m-0 grid grid-cols-1 gap-x-3 gap-y-1 text-[14px] sm:grid-cols-[130px_1fr]">
          <Row k="OS Name" v={`${osName} (Retro Desktop Shell)`} />
          <Row k="Version" v={`v${osVersion}`} />
          <Row k="Owner" v={profile.name} />
          <Row k="Identity" v={profile.status} />
          <Row k="Institution" v={profile.institution} />
          <Row k="Leadership" v={profile.leadership.map((l) => l.title).join(" · ")} />
          <Row k="Affiliations" v={profile.affiliations.map((a) => a.name).join(" · ")} />
        </dl>
      </section>

      <section className="groupbox" aria-labelledby="si-tech">
        <h2 id="si-tech" className="groupbox-label !m-0 !text-[13px]">
          Technologies &amp; build telemetry
        </h2>
        <dl className="m-0 grid grid-cols-1 gap-x-3 gap-y-1 text-[14px] sm:grid-cols-[130px_1fr]">
          <Row k="Portfolio Stack" v="Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Web Audio API" />
          <Row k="Quality Suite" v="Vitest · Playwright · axe-core · ESLint" />
          <Row
            k="Source"
            v={`${buildInfo.sourceFiles} files · ${buildInfo.sourceLines.toLocaleString("en-US")} lines · ${buildInfo.components} components`}
          />
          <Row
            k="Projects"
            v={`${projects.length} flagship builds · ${stats.originalRepos} original GitHub repos (@${profile.github.user})`}
          />
          <Row k="Browser" v={`${userAgentShort} (${browserInfo})`} />
          <Row
            k="Viewport"
            v={`${viewport.w}×${viewport.h} · ${viewport.mobile ? "Mobile Launcher" : "Desktop Windowed"} · Reduced Motion: ${reduced ? "On" : "Off"}`}
          />
        </dl>
      </section>

      <section className="groupbox" aria-labelledby="si-display">
        <h2 id="si-display" className="groupbox-label !m-0 !text-[13px]">
          Display, audio &amp; notifications
        </h2>
        <div className="flex flex-col gap-2 text-[14px]">
          <fieldset className="m-0 flex flex-wrap items-center gap-x-4 gap-y-1 border-0 p-0">
            <legend className="float-left mr-3 p-0 font-semibold">Wallpaper</legend>
            {WALLPAPERS.map((w) => (
              <label key={w.id} className="flex items-center gap-1.5">
                <input
                  type="radio"
                  name="wallpaper"
                  value={w.id}
                  checked={wallpaper === w.id}
                  onChange={() => setWallpaper(w.id)}
                />
                {w.label}
              </label>
            ))}
          </fieldset>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={crt === "on"} onChange={(e) => setCrt(e.target.checked ? "on" : "off")} />
            Subtle CRT scanlines on desktop wallpaper
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={sound === "1"} onChange={(e) => setSound(e.target.checked ? "1" : "0")} />
            Synthesised interface sound effects
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={tips === "1"} onChange={(e) => setTips(e.target.checked ? "1" : "0")} />
            Desktop tips &amp; status notifications
          </label>
          <div className="mt-1 flex flex-wrap gap-2">
            <button type="button" className="btn btn-sm btn-primary" onClick={() => open("settings")}>
              Open Full Settings (SETTINGS.exe)
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setBooted("0");
                window.location.reload();
              }}
            >
              Replay Boot Sequence
            </button>
          </div>
        </div>
      </section>

      <section className="groupbox" aria-labelledby="si-keys">
        <h2 id="si-keys" className="groupbox-label !m-0 !text-[13px]">
          Keyboard shortcuts &amp; exploration
        </h2>
        <ul className="!my-0 text-[13.5px]">
          <li>
            <kbd className="kbd">Ctrl</kbd>+<kbd className="kbd">K</kbd> — Open Quick Run dialog
          </li>
          <li>
            <kbd className="kbd">Alt</kbd>+<kbd className="kbd">M</kbd> — Minimize all windows (Show Desktop)
          </li>
          <li>
            <kbd className="kbd">Arrows</kbd> + <kbd className="kbd">Enter</kbd> — Navigate and launch desktop icons
          </li>
          <li>
            <kbd className="kbd">↑ ↑ ↓ ↓ ← → ← → B A</kbd> — Unlock secret workspace
          </li>
        </ul>
        <ul className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0" style={{ maxWidth: "none" }}>
          {exploring.map((x) => (
            <li key={x.key}>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => open("projects", { tab: "featured", tag: x.key })}
              >
                {x.label}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </Pane>
  );
}
