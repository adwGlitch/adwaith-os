"use client";

import { useCallback, useId, useMemo, useState } from "react";
import {
  PROJECT_FOLDERS,
  folderById,
  projects,
  projectsInFolder,
} from "@/data/projects";
import type { ExplorerFolderId, Project, Status } from "@/data/types";
import { exploring } from "@/data/profile";
import { PixelIcon } from "@/components/os/PixelIcon";
import { Tag } from "@/components/ui";
import type { AppProps } from "@/components/os/app-components";
import { ProjectCard } from "./ProjectCard";
import { StatusBar } from "./common";

type ExplorerScope = "root" | "all" | ExplorerFolderId;

const STATUS_FILTERS: Status[] = [
  "LIVE",
  "PROTOTYPE",
  "IN DEVELOPMENT",
  "HARDWARE",
  "LOCAL ONLY",
  "FORK",
  "EXPERIMENTAL",
  "CONCEPT",
  "ARCHIVED",
  "NEEDS REVIEW",
];

function initialScope(tab?: string, tag?: string): ExplorerScope {
  if (tag) return "all";
  if (!tab || tab === "featured") return "featured";
  if (tab === "repos" || tab === "all") return "all";
  if (tab === "hardware") return "embedded-iot";
  if (tab === "ai-software") return "ai-systems";
  if (PROJECT_FOLDERS.some((f) => f.id === tab)) return tab as ExplorerFolderId;
  return "featured";
}

function addressFor(scope: ExplorerScope): string {
  if (scope === "root") return "C:\\ADWAITH.OS\\Projects";
  if (scope === "all") return "C:\\ADWAITH.OS\\Projects\\All Catalog";
  const folder = folderById(scope);
  return `C:\\ADWAITH.OS\\Projects\\${folder?.pathSegment ?? scope}`;
}

export function ProjectsApp({ tab, tag }: AppProps) {
  const uid = useId().replace(/:/g, "");
  const [history, setHistory] = useState<ExplorerScope[]>(() => [initialScope(tab, tag)]);
  const [histIdx, setHistIdx] = useState(0);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | Status>("ALL");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [showEmpty, setShowEmpty] = useState(false);
  const [tagFilter, setTagFilter] = useState<string | undefined>(tag);

  const scope = history[histIdx] ?? "featured";

  const navigate = useCallback(
    (next: ExplorerScope) => {
      if (next === scope) return;
      setHistory((prev) => [...prev.slice(0, histIdx + 1), next]);
      setHistIdx((i) => i + 1);
    },
    [histIdx, scope],
  );

  const goBack = useCallback(() => {
    setHistIdx((i) => Math.max(0, i - 1));
  }, []);

  const goUp = useCallback(() => {
    if (scope !== "root") navigate("root");
  }, [navigate, scope]);

  const hasActiveFilter =
    Boolean(q.trim()) || statusFilter !== "ALL" || featuredOnly || Boolean(tagFilter);

  const effectiveScope: ExplorerScope =
    scope === "root" && hasActiveFilter ? "all" : scope;

  const emptyRepoCount = useMemo(
    () => projects.filter((p) => p.isEmptyRepo).length,
    [],
  );

  const folderCounts = useMemo(() => {
    const map = new Map<ExplorerFolderId, number>();
    for (const f of PROJECT_FOLDERS) {
      map.set(f.id, projectsInFolder(f.id, showEmpty).length);
    }
    return map;
  }, [showEmpty]);

  const totalVisible = useMemo(
    () => projects.filter((p) => showEmpty || !p.isEmptyRepo).length,
    [showEmpty],
  );

  const filteredList = useMemo((): Project[] => {
    if (effectiveScope === "root") return [];
    const pool =
      effectiveScope === "all"
        ? projects
            .filter((p) => showEmpty || !p.isEmptyRepo)
            .slice()
            .sort((a, b) => {
              if (a.featured !== b.featured) return a.featured ? -1 : 1;
              if (a.featured && b.featured) return (a.featuredRank ?? 99) - (b.featuredRank ?? 99);
              return a.name.localeCompare(b.name);
            })
        : projectsInFolder(effectiveScope, showEmpty);

    const needle = q.trim().toLowerCase();
    return pool
      .filter((p) => !featuredOnly || p.featured)
      .filter((p) => statusFilter === "ALL" || p.status === statusFilter)
      .filter((p) => !tagFilter || p.tags.includes(tagFilter))
      .filter((p) => {
        if (!needle) return true;
        return [
          p.name,
          p.repo ?? "",
          p.exe,
          p.tagline,
          p.overview,
          p.attribution?.label ?? "",
          ...p.stack,
          ...p.tags,
        ]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      });
  }, [effectiveScope, featuredOnly, q, showEmpty, statusFilter, tagFilter]);

  const activeFolderMeta =
    effectiveScope !== "root" && effectiveScope !== "all"
      ? folderById(effectiveScope)
      : undefined;

  const tagLabel = exploring.find((x) => x.key === tagFilter)?.label ?? tagFilter;

  const resetFilters = () => {
    setQ("");
    setStatusFilter("ALL");
    setFeaturedOnly(false);
    setTagFilter(undefined);
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-[var(--c-face)]">
      {/* Explorer Header + Address & Navigation Bar */}
      <div className="flex flex-col gap-2 border-b border-[var(--c-rule)] bg-[var(--c-face)] px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 pr-2">
            <PixelIcon name="folder" size={20} />
            <h1 className="!m-0 font-[family-name:var(--font-pixel)] text-[18px] leading-none text-[var(--c-navy)]">
              PROJECTS.exe
            </h1>
          </div>

          <button
            type="button"
            className="btn btn-sm"
            onClick={goBack}
            disabled={histIdx === 0}
            aria-label="Back to previous folder"
          >
            ← Back
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={goUp}
            disabled={scope === "root"}
            aria-label="Up to Desktop Folders"
          >
            ↑ Folders
          </button>

          <div className="min-w-0 w-full flex-1 sm:w-auto sm:min-w-[180px]">
            <label className="sr-only" htmlFor={`${uid}-addr`}>
              Current explorer path
            </label>
            <input
              id={`${uid}-addr`}
              type="text"
              readOnly
              value={addressFor(effectiveScope)}
              className="field !py-0.5 font-[family-name:var(--font-mono)] text-[12px]"
            />
          </div>
        </div>

        {/* Search, Category Filter, Status Filter & Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor={`${uid}-q`}>
            Search projects and repositories
          </label>
          <input
            id={`${uid}-q`}
            type="search"
            className="field min-w-0 w-full flex-1 sm:w-auto sm:min-w-[180px]"
            placeholder="Search projects, repos, stack, attribution…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />

          <label className="sr-only" htmlFor={`${uid}-cat`}>
            Category folder filter
          </label>
          <select
            id={`${uid}-cat`}
            className="field w-full sm:w-auto"
            style={{ minWidth: 0 }}
            value={scope}
            onChange={(e) => navigate(e.target.value as ExplorerScope)}
          >
            <option value="root">Desktop Folders (8)</option>
            <option value="all">All Categories ({totalVisible})</option>
            {PROJECT_FOLDERS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label} ({folderCounts.get(f.id) ?? 0})
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor={`${uid}-st`}>
            Development status filter
          </label>
          <select
            id={`${uid}-st`}
            className="field w-full sm:w-auto"
            style={{ minWidth: 0 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "ALL" | Status)}
          >
            <option value="ALL">All Statuses</option>
            {STATUS_FILTERS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <label className="flex cursor-pointer items-center gap-1.5 text-[12.5px]">
            <input
              type="checkbox"
              checked={featuredOnly}
              onChange={(e) => setFeaturedOnly(e.target.checked)}
            />
            Featured only
          </label>

          <label className="flex cursor-pointer items-center gap-1.5 text-[12.5px]">
            <input
              type="checkbox"
              checked={showEmpty}
              onChange={(e) => setShowEmpty(e.target.checked)}
            />
            Show empty ({emptyRepoCount})
          </label>
        </div>
      </div>

      {/* Main Two-Pane Explorer Area */}
      <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
        {/* Folder Navigation Sidebar (collapsible horizontal rail on mobile, sidebar on >=sm) */}
        <nav
          aria-label="Project folders"
          className="bevel-in shrink-0 overflow-auto bg-[var(--c-paper-2)] p-2 sm:w-[225px]"
        >
          <div className="mb-1.5 hidden font-[family-name:var(--font-pixel)] text-[11.5px] uppercase tracking-wider text-[var(--c-ink-2)] sm:block">
            Explorer Folders
          </div>
          <ul
            className="m-0 flex list-none gap-1 overflow-x-auto p-0 sm:flex-col sm:overflow-visible"
            style={{ maxWidth: "none" }}
          >
            <li className="shrink-0">
              <button
                type="button"
                className={`btn btn-sm w-full !justify-between !text-left ${
                  scope === "root" ? "btn-primary" : ""
                }`}
                onClick={() => navigate("root")}
                aria-current={scope === "root" ? "page" : undefined}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <PixelIcon name="computer" size={14} />
                  <span>Desktop Folders</span>
                </span>
                <span className="font-[family-name:var(--font-mono)] text-[11px]">8</span>
              </button>
            </li>
            <li className="shrink-0">
              <button
                type="button"
                className={`btn btn-sm w-full !justify-between !text-left ${
                  effectiveScope === "all" && scope === "all" ? "btn-primary" : ""
                }`}
                onClick={() => navigate("all")}
                aria-current={scope === "all" ? "page" : undefined}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <PixelIcon name="layers" size={14} />
                  <span>All Projects</span>
                </span>
                <span className="font-[family-name:var(--font-mono)] text-[11px]">
                  {totalVisible}
                </span>
              </button>
            </li>
            {PROJECT_FOLDERS.map((f) => {
              const active = effectiveScope === f.id;
              return (
                <li key={f.id} className="shrink-0">
                  <button
                    type="button"
                    className={`btn btn-sm w-full !justify-between !text-left ${
                      active ? "btn-primary" : ""
                    }`}
                    onClick={() => navigate(f.id)}
                    aria-current={active ? "page" : undefined}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <PixelIcon name={f.icon} size={14} />
                      <span className="truncate">{f.label}</span>
                    </span>
                    <span className="font-[family-name:var(--font-mono)] text-[11px]">
                      {folderCounts.get(f.id) ?? 0}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right File / Folder Contents Pane */}
        <div className="pane min-w-0 flex-1">
          <div className="pane-inner prose-os">
            {tagFilter ? (
              <div className="mb-3 flex flex-wrap items-center gap-2 text-[13px]">
                <span>Topic filter:</span>
                <Tag>{tagLabel}</Tag>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setTagFilter(undefined)}
                >
                  Clear topic
                </button>
              </div>
            ) : null}

            {effectiveScope === "root" ? (
              <section aria-labelledby={`${uid}-root-h`}>
                <h2 id={`${uid}-root-h`} className="!mt-0 !text-[19px]">
                  Desktop Project Folders
                </h2>
                <p className="!mt-1 text-[14px] text-[var(--c-ink-2)]">
                  Select a folder to explore @adwGlitch repositories and engineering prototypes, or switch to All Projects to search the complete catalog.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {PROJECT_FOLDERS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      className="panel flex cursor-pointer items-start gap-3 p-3 text-left hover:bg-[var(--c-paper-2)]"
                      onClick={() => navigate(f.id)}
                    >
                      <PixelIcon name={f.icon} size={32} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="font-[family-name:var(--font-pixel)] text-[16px] text-[var(--c-navy)]">
                            {f.label}
                          </span>
                          <span className="pill" data-kind="tag">
                            {folderCounts.get(f.id) ?? 0}
                          </span>
                        </span>
                        <span className="mt-1 block text-[13px] leading-snug text-[var(--c-ink-2)]">
                          {f.description}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            ) : (
              <section aria-labelledby={`${uid}-sec-h`}>
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h2 id={`${uid}-sec-h`} className="!m-0 !text-[19px]">
                      {activeFolderMeta ? activeFolderMeta.label : "All Cataloged Projects"}
                    </h2>
                    <p className="!mb-0 !mt-1 text-[13.5px] text-[var(--c-ink-2)]">
                      {activeFolderMeta
                        ? activeFolderMeta.description
                        : "All non-empty audited @adwGlitch repositories and hardware concepts, with prioritized Featured Builds listed first."}
                    </p>
                  </div>
                  {hasActiveFilter ? (
                    <button type="button" className="btn btn-sm" onClick={resetFilters}>
                      Reset filters
                    </button>
                  ) : null}
                </div>

                {filteredList.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    {filteredList.map((p) => (
                      <ProjectCard key={p.slug} project={p} />
                    ))}
                  </div>
                ) : (
                  <div className="panel p-4">
                    <p className="!mt-0 flex items-center gap-2 font-medium">
                      <PixelIcon name="info" size={20} />
                      No projects match the current filters in{" "}
                      {activeFolderMeta ? activeFolderMeta.label : "this view"}.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {effectiveScope !== "all" ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => navigate("all")}
                        >
                          Search across all folders
                        </button>
                      ) : null}
                      <button type="button" className="btn btn-sm" onClick={resetFilters}>
                        Reset filters
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </div>

      <StatusBar
        items={[
          effectiveScope === "root"
            ? `${PROJECT_FOLDERS.length} folders · ${totalVisible} visible repos`
            : `${filteredList.length} item${filteredList.length === 1 ? "" : "s"} in view`,
          showEmpty ? "Including empty repos" : `${emptyRepoCount} empty repos hidden`,
        ]}
      />
    </div>
  );
}
