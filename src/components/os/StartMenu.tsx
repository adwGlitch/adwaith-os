"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { APPS, HIDDEN_APP_IDS } from "@/lib/apps-meta";
import { featuredProjects, visibleProjects } from "@/data/projects";
import { profile } from "@/data/profile";
import { PREF_KEYS, usePref } from "@/lib/prefs";
import { PixelIcon } from "./PixelIcon";
import { useWm } from "./WindowManager";

interface StartMenuProps {
  onClose: () => void;
  onLock?: () => void;
  onRestart: () => void;
  onShutdown: () => void;
  onOpenRun: () => void;
}

const MAIN_ORDER = ["welcome", "projects", "files", "notes", "games", "terminal", "settings"];
const PINNED_IDS = ["projects", "files", "games", "settings"];

export function StartMenu({ onClose, onLock, onRestart, onShutdown, onOpenRun }: StartMenuProps) {
  const { open } = useWm();
  const ref = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [fly, setFly] = useState(false);
  const [showAllApps, setShowAllApps] = useState(false);
  const [query, setQuery] = useState("");
  const [recentRaw] = usePref(PREF_KEYS.recentApps, "[]");

  const recentApps = useMemo(() => {
    try {
      const ids = JSON.parse(recentRaw) as string[];
      if (!Array.isArray(ids)) return [];
      return ids
        .filter((id) => !HIDDEN_APP_IDS.has(id))
        .map((id) => APPS.find((a) => a.id === id))
        .filter((x): x is NonNullable<typeof x> => Boolean(x))
        .slice(0, 3);
    } catch {
      return [];
    }
  }, [recentRaw]);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (ref.current?.contains(t) || t.closest("#start-button")) return;
      onClose();
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        document.getElementById("start-button")?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    searchRef.current?.focus();
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const launch = (id: string) => {
    open(id);
    onClose();
  };

  const q = query.trim().toLowerCase();
  const matchingApps = useMemo(() => {
    if (!q) return [];
    return APPS.filter(
      (a) =>
        !HIDDEN_APP_IDS.has(a.id) &&
        (a.title.toLowerCase().includes(q) || a.blurb.toLowerCase().includes(q) || a.id.toLowerCase().includes(q)),
    ).slice(0, 6);
  }, [q]);

  const matchingProjects = useMemo(() => {
    if (!q) return [];
    return visibleProjects
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.stack.some((s) => s.toLowerCase().includes(q)),
      )
      .slice(0, 5);
  }, [q]);

  const onArrow = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    if (document.activeElement === searchRef.current && e.key === "ArrowUp") return;
    const items = [
      ...(ref.current?.querySelectorAll<HTMLElement>(".start-list > .start-item, .start-fly .start-item, .start-search-hit") ?? []),
    ];
    if (items.length === 0) return;
    const i = items.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    if (i < 0) {
      items[0].focus();
      return;
    }
    const next = e.key === "ArrowDown" ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
    items[next].focus();
  };

  const programs = APPS.filter((a) => a.start === "programs");
  const allPublicApps = APPS.filter((a) => !HIDDEN_APP_IDS.has(a.id));
  const recommended = featuredProjects.slice(0, 3);

  return (
    <div ref={ref} id="start-menu" className="start-menu" role="menu" aria-label="Start menu" onKeyDown={onArrow}>
      <div className="start-banner" aria-hidden="true">
        <span>
          ADWAITH<b>.OS</b>
        </span>
      </div>
      <div className="start-list" style={{ maxHeight: "min(76vh, 620px)", overflowY: "auto" }}>
        <div className="flex items-center gap-3 px-2 py-2">
          <div
            aria-hidden="true"
            className="grid h-10 w-10 shrink-0 place-items-center bg-[var(--c-navy)] font-[family-name:var(--font-pixel)] text-[19px] text-[#f7dc88]"
            style={{ boxShadow: "inset 1px 1px #6b91c4, inset -1px -1px #081533" }}
          >
            {profile.monogram}
          </div>
          <div className="min-w-0">
            <p className="m-0 truncate font-[family-name:var(--font-pixel)] text-[16px] leading-tight">
              {profile.displayName}
            </p>
            <p className="m-0 truncate text-[12px] leading-tight text-[var(--c-ink-2)]">
              ECE · AI · Embedded · CEK
            </p>
          </div>
        </div>

        {/* Live Search across apps & projects */}
        <div className="px-2 pb-2">
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search apps & projects…"
            aria-label="Search apps and projects"
            className="w-full px-2 py-1 text-[13px]"
            style={{
              background: "#fff",
              color: "#141720",
              border: "1px solid #484f5d",
              boxShadow: "inset 1px 1px 0 rgba(0,0,0,0.18)",
            }}
          />
        </div>

        {q ? (
          <div className="px-1 pb-2">
            {matchingApps.length === 0 && matchingProjects.length === 0 && (
              <p className="m-0 px-2 py-2 text-[12px] text-[var(--c-ink-2)]">No matches for &ldquo;{query}&rdquo;.</p>
            )}
            {matchingApps.length > 0 && (
              <>
                <p className="m-0 px-2 py-1 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[var(--c-ink-2)]">
                  Applications
                </p>
                {matchingApps.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    role="menuitem"
                    className="start-item start-search-hit"
                    onClick={() => launch(a.id)}
                  >
                    <PixelIcon name={a.icon} size={20} />
                    <span className="truncate">{a.title}</span>
                  </button>
                ))}
              </>
            )}
            {matchingProjects.length > 0 && (
              <>
                <p className="m-0 mt-1 px-2 py-1 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[var(--c-ink-2)]">
                  Projects
                </p>
                {matchingProjects.map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    role="menuitem"
                    className="start-item start-search-hit"
                    onClick={() => launch(`project:${p.slug}`)}
                  >
                    <PixelIcon name={p.thumbnail.icon || "folder"} size={20} />
                    <span className="truncate">{p.name}</span>
                  </button>
                ))}
              </>
            )}
          </div>
        ) : (
          <>
            {/* Pinned quick row */}
            <div className="grid grid-cols-4 gap-1 px-2 pb-1.5">
              {PINNED_IDS.map((id) => {
                const a = APPS.find((x) => x.id === id);
                if (!a) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    role="menuitem"
                    className="btn btn-sm flex flex-col items-center gap-0.5 py-1.5 text-[11px]"
                    onClick={() => launch(id)}
                    title={a.title}
                  >
                    <PixelIcon name={a.icon} size={18} />
                    <span className="w-full truncate text-center">{a.title.replace(".exe", "")}</span>
                  </button>
                );
              })}
            </div>

            <div className="start-sep" role="separator" />

            <div className="relative">
              <button
                type="button"
                role="menuitem"
                className="start-item"
                aria-haspopup="menu"
                aria-expanded={fly}
                onClick={() => setFly(true)}
                onMouseEnter={() => setFly(true)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") {
                    setFly(true);
                    window.setTimeout(() => ref.current?.querySelector<HTMLElement>(".start-fly .start-item")?.focus(), 0);
                  }
                  if (e.key === "ArrowLeft") setFly(false);
                }}
              >
                <PixelIcon name="layers" size={24} />
                <span>Programs</span>
                <span className="arrow" aria-hidden="true">
                  ▸
                </span>
              </button>
              {fly && (
                <div className="start-fly" role="menu" aria-label="Programs" onMouseLeave={() => setFly(false)}>
                  {programs.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      role="menuitem"
                      className="start-item"
                      onClick={() => launch(a.id)}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowLeft" || e.key === "Escape") {
                          e.stopPropagation();
                          setFly(false);
                          ref.current?.querySelector<HTMLElement>(".start-list .start-item[aria-haspopup]")?.focus();
                        }
                      }}
                    >
                      <PixelIcon name={a.icon} size={20} />
                      <span>{a.title}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {MAIN_ORDER.map((id) => {
              const a = APPS.find((x) => x.id === id);
              if (!a) return null;
              return (
                <button
                  key={id}
                  type="button"
                  role="menuitem"
                  className="start-item"
                  onMouseEnter={() => setFly(false)}
                  onClick={() => launch(id)}
                >
                  <PixelIcon name={a.icon} size={24} />
                  <span>{a.title}</span>
                </button>
              );
            })}

            <button
              type="button"
              role="menuitem"
              className="start-item"
              aria-expanded={showAllApps}
              onClick={() => setShowAllApps((v) => !v)}
            >
              <PixelIcon name="folder" size={20} />
              <span>{showAllApps ? "Hide All Apps ▴" : `All Apps (${allPublicApps.length}) ▾`}</span>
            </button>

            {showAllApps && (
              <div className="mx-1 mb-1 flex flex-col gap-0.5 rounded p-1" style={{ background: "rgba(0,0,0,0.08)" }}>
                {allPublicApps.map((a) => (
                  <button
                    key={`all-${a.id}`}
                    type="button"
                    role="menuitem"
                    className="start-item"
                    onClick={() => launch(a.id)}
                  >
                    <PixelIcon name={a.icon} size={18} />
                    <span className="truncate">{a.title}</span>
                  </button>
                ))}
              </div>
            )}

            {recentApps.length > 0 && (
              <>
                <div className="start-sep" role="separator" />
                <p className="m-0 px-2 pt-1 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[var(--c-ink-2)]">
                  Recent
                </p>
                {recentApps.map((a) => (
                  <button
                    key={`rec-${a.id}`}
                    type="button"
                    role="menuitem"
                    className="start-item"
                    onClick={() => launch(a.id)}
                  >
                    <PixelIcon name={a.icon} size={18} />
                    <span className="truncate">{a.title}</span>
                  </button>
                ))}
              </>
            )}

            <div className="start-sep" role="separator" />
            <p className="m-0 px-2 pt-1 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[var(--c-ink-2)]">
              Recommended Projects
            </p>
            {recommended.map((p) => (
              <button
                key={`feat-${p.slug}`}
                type="button"
                role="menuitem"
                className="start-item"
                onClick={() => launch(`project:${p.slug}`)}
              >
                <PixelIcon name={p.thumbnail.icon || "folder"} size={18} />
                <span className="truncate">{p.name}</span>
              </button>
            ))}
          </>
        )}

        <div className="start-sep" role="separator" />
        <button
          type="button"
          role="menuitem"
          className="start-item"
          onMouseEnter={() => setFly(false)}
          onClick={() => {
            onClose();
            onOpenRun();
          }}
        >
          <PixelIcon name="rocket" size={22} />
          <span>Run…</span>
        </button>
        <button
          type="button"
          role="menuitem"
          className="start-item"
          onMouseEnter={() => setFly(false)}
          onClick={() => launch("settings")}
        >
          <PixelIcon name="gear" size={22} />
          <span>Settings</span>
        </button>
        {onLock && (
          <button
            type="button"
            role="menuitem"
            className="start-item"
            onMouseEnter={() => setFly(false)}
            onClick={() => {
              onClose();
              onLock();
            }}
          >
            <PixelIcon name="lock" size={22} />
            <span>Lock</span>
          </button>
        )}
        <button
          type="button"
          role="menuitem"
          className="start-item"
          onMouseEnter={() => setFly(false)}
          onClick={() => {
            onClose();
            onRestart();
          }}
        >
          <PixelIcon name="computer" size={22} />
          <span>Restart…</span>
        </button>
        <button
          type="button"
          role="menuitem"
          className="start-item"
          onMouseEnter={() => setFly(false)}
          onClick={() => {
            onClose();
            onShutdown();
          }}
        >
          <PixelIcon name="power" size={22} />
          <span>Shut Down…</span>
        </button>
      </div>
    </div>
  );
}
