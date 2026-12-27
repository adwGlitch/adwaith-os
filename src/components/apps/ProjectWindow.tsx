"use client";

import { useId, useMemo, useState } from "react";
import { folderById, projectBySlug } from "@/data/projects";
import { githubSnapshot } from "@/lib/github-stats";
import { useWm } from "@/components/os/WindowManager";
import { PixelIcon } from "@/components/os/PixelIcon";
import { ArchitectureDiagram } from "@/components/diagrams/ArchitectureDiagram";
import { ExtLink, StatusPill, TabPanel, Tabs, Tag, statusHelp } from "@/components/ui";
import { projectIcon } from "@/lib/apps-meta";
import type { AppProps } from "@/components/os/app-components";
import { SectionTitle } from "./common";
import { Gallery } from "./Gallery";

const fmt = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "—";

export function ProjectWindow({ slug }: AppProps) {
  const p = slug ? projectBySlug(slug) : undefined;
  const { open } = useWm();
  const base = useId().replace(/:/g, "");
  const [tab, setTab] = useState("overview");

  const repo = useMemo(() => githubSnapshot.repos.find((r) => r.name === p?.repo), [p?.repo]);

  if (!p) {
    return (
      <div className="pane">
        <div className="pane-inner prose-os">
          <h1>404: project not found</h1>
          <p>There is no project called “{slug}”. Open PROJECTS.exe to browse available projects.</p>
          <button type="button" className="btn btn-primary" onClick={() => open("projects")}>
            Open PROJECTS.exe
          </button>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "arch", label: "Architecture" },
    { id: "contrib", label: "Contribution & Status" },
    { id: "shots", label: "Screenshots" },
  ];
  const gh = p.repoAccessible ? p.githubUrl : null;
  const folder = folderById(p.category);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-3 bg-[var(--c-face)] px-3 py-2">
        <PixelIcon name={projectIcon(p)} size={36} />
        <div className="min-w-0 flex-1">
          <h1 className="m-0 font-[family-name:var(--font-pixel)] text-[22px] leading-tight text-[var(--c-ink)]">
            {p.name}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <StatusPill status={p.status} />
            <span className="label-px !text-[11.5px]">{p.exe}</span>
            {folder ? (
              <button
                type="button"
                className="pill cursor-pointer hover:bg-[#dce6f7]"
                data-kind="tag"
                onClick={() => open("projects", { tab: folder.id })}
              >
                {folder.label}
              </button>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => open("projects", { tab: p.category })}
          >
            ← Explorer
          </button>
          {p.demoUrl ? (
            <ExtLink href={p.demoUrl} variant="primary" className="btn-sm">
              Live Demo
            </ExtLink>
          ) : null}
          {gh ? (
            <ExtLink href={gh} variant={p.demoUrl ? "button" : "primary"} className="btn-sm">
              GitHub Repo
            </ExtLink>
          ) : (
            <span className="pill" data-status={p.status === "NEEDS REVIEW" ? "NEEDS REVIEW" : "LOCAL ONLY"}>
              {p.repo ? "Repo Private / Pending" : "Concept Placeholder"}
            </span>
          )}
        </div>
      </div>

      <Tabs tabs={tabs} value={tab} onChange={setTab} label={`${p.name} sections`} idBase={base} />

      <div className="pane" style={{ flex: 1 }}>
        <div className="pane-inner prose-os">
          {p.reviewReason || p.status === "NEEDS REVIEW" ? (
            <div className="groupbox !mt-0 mb-3" role="note">
              <span className="groupbox-label">NEEDS REVIEW — Verification &amp; Scope Notice</span>
              <p className="!my-0 text-[13.5px]">
                {p.reviewReason ?? p.statusSummary}
              </p>
            </div>
          ) : null}

          {p.attribution ? (
            <div className="groupbox !mt-0 mb-3" role="note">
              <span className="groupbox-label">Attribution · {p.attribution.label}</span>
              <p className="!my-0 text-[13.5px]">
                {p.attribution.detail}
                {p.attribution.upstreamUrl ? (
                  <>
                    {" "}
                    <ExtLink href={p.attribution.upstreamUrl}>{p.attribution.upstreamUrl}</ExtLink>
                  </>
                ) : null}
              </p>
            </div>
          ) : null}

          {p.note ? (
            <div className="groupbox !mt-0 mb-4" role="note">
              <span className="groupbox-label">Project note</span>
              <p className="!my-0 text-[14px]">{p.note}</p>
            </div>
          ) : null}

          <TabPanel idBase={base} id="overview" active={tab === "overview"}>
            <SectionTitle>Project description</SectionTitle>
            <p className="!mt-0 text-[15.5px]">{p.overview}</p>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <section>
                <SectionTitle>Problem statement</SectionTitle>
                <p className="!mt-0">{p.problem}</p>
              </section>
              {p.solution ? (
                <section>
                  <SectionTitle>Approach</SectionTitle>
                  <p className="!mt-0">{p.solution}</p>
                </section>
              ) : null}
            </div>

            {p.features?.length ? (
              <>
                <SectionTitle>Key capabilities</SectionTitle>
                <ul>
                  {p.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </>
            ) : null}

            <SectionTitle>Technologies used</SectionTitle>
            <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0" style={{ maxWidth: "none" }}>
              {p.stack.map((s) => (
                <li key={s}>
                  <Tag>{s}</Tag>
                </li>
              ))}
            </ul>

            <SectionTitle>Repository &amp; deployment status</SectionTitle>
            <dl className="m-0 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1.5 text-[14px]">
              <dt className="font-semibold">Category</dt>
              <dd className="m-0">{folder?.label ?? p.category}</dd>
              <dt className="font-semibold">Status</dt>
              <dd className="m-0">
                <b>{p.status}</b> — {p.statusSummary}
              </dd>
              <dt className="font-semibold">GitHub</dt>
              <dd className="m-0">
                {gh ? (
                  <span>
                    <ExtLink href={gh}>{gh}</ExtLink>
                    {repo ? (
                      <span className="text-[var(--c-ink-2)]">
                        {" "}
                        (created {fmt(repo.createdAt)} · pushed {fmt(repo.pushedAt)})
                      </span>
                    ) : null}
                  </span>
                ) : (
                  <span>{p.repoPlaceholder}</span>
                )}
              </dd>
              {p.demoUrl ? (
                <>
                  <dt className="font-semibold">External demo</dt>
                  <dd className="m-0">
                    <ExtLink href={p.demoUrl}>{p.demoUrl}</ExtLink>
                  </dd>
                </>
              ) : null}
              {p.facts?.map((f) => (
                <FactRow key={f.label} label={f.label} value={f.value} />
              ))}
            </dl>
          </TabPanel>

          <TabPanel idBase={base} id="arch" active={tab === "arch"}>
            <SectionTitle>Technical architecture</SectionTitle>
            <div className="bevel-in !shadow-none border border-[var(--c-rule)] bg-[var(--c-paper-2)] p-3">
              <ArchitectureDiagram rows={p.architecture} label={`${p.name} technical architecture`} />
            </div>

            {p.howItWorks?.length ? (
              <>
                <SectionTitle>System data flow</SectionTitle>
                <ol className="!mt-0">
                  {p.howItWorks.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </>
            ) : null}
          </TabPanel>

          <TabPanel idBase={base} id="contrib" active={tab === "contrib"}>
            <SectionTitle>My contribution</SectionTitle>
            <p className="!mt-0">{p.contribution}</p>

            {p.attribution ? (
              <>
                <SectionTitle>Team, fork &amp; upstream attribution</SectionTitle>
                <div className="panel p-3 text-[14px]">
                  <p className="!m-0 font-semibold text-[var(--c-navy)]">{p.attribution.label}</p>
                  <p className="!mb-0 !mt-1">{p.attribution.detail}</p>
                  {p.attribution.upstreamUrl ? (
                    <p className="!mb-0 !mt-1.5">
                      Upstream link: <ExtLink href={p.attribution.upstreamUrl}>{p.attribution.upstreamUrl}</ExtLink>
                    </p>
                  ) : null}
                </div>
              </>
            ) : null}

            <div className="groupbox mt-4" role="note">
              <span className="groupbox-label">Current development status</span>
              <p className="!my-0 flex flex-wrap items-center gap-2">
                <StatusPill status={p.status} />
                <span>{p.statusSummary}</span>
              </p>
              <p className="!mb-0 !mt-2 text-[13px] text-[var(--c-ink-2)]">{statusHelp[p.status]}</p>
            </div>

            <SectionTitle>GitHub link</SectionTitle>
            <div className="panel p-3 text-[14px]">
              {gh ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>{p.repoPlaceholder}</span>
                  <ExtLink href={gh} variant="button" className="btn-sm">
                    Open on GitHub
                  </ExtLink>
                </div>
              ) : (
                <p className="!m-0 text-[var(--c-ink-2)]">{p.repoPlaceholder}</p>
              )}
            </div>

            {p.future?.length ? (
              <>
                <SectionTitle>Next engineering milestones</SectionTitle>
                <ul>
                  {p.future.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </>
            ) : null}
          </TabPanel>

          <TabPanel idBase={base} id="shots" active={tab === "shots"}>
            <SectionTitle>Screenshots</SectionTitle>
            {p.screenshots?.length ? (
              <Gallery shots={p.screenshots} projectName={p.name} />
            ) : (
              <div className="panel p-4" role="region" aria-label="Screenshots placeholder">
                <div
                  className="bevel-in grid place-items-center bg-[#e9edf2] p-6 text-center"
                  style={{ minHeight: 200 }}
                >
                  <div className="flex max-w-[420px] flex-col items-center gap-2">
                    <PixelIcon name={projectIcon(p)} size={48} />
                    <p className="!m-0 font-[family-name:var(--font-pixel)] text-[17px] text-[var(--c-navy)]">
                      Screenshots Placeholder
                    </p>
                    <p className="!m-0 text-[13.5px] text-[var(--c-ink-2)]">{p.screenshotsPlaceholder}</p>
                  </div>
                </div>
              </div>
            )}
          </TabPanel>

          <section className="mt-4 pt-3" style={{ borderTop: "1px dashed var(--c-rule)" }} aria-label="Personal project notes">
            <ProjectPersonalNotes slug={p.slug} name={p.name} />
          </section>
        </div>
      </div>
    </div>
  );
}

function ProjectPersonalNotes({ slug, name }: { slug: string; name: string }) {
  const key = "adwaithos:projectNotes:v1";
  const [note, setNote] = useState(() => {
    if (typeof window === "undefined") return "";
    try {
      const map = JSON.parse(window.localStorage.getItem(key) ?? "{}") as Record<string, string>;
      return map[slug] ?? "";
    } catch {
      return "";
    }
  });
  const [saved, setSaved] = useState(false);

  const save = (val: string) => {
    setNote(val);
    setSaved(false);
    try {
      const map = JSON.parse(window.localStorage.getItem(key) ?? "{}") as Record<string, string>;
      map[slug] = val;
      window.localStorage.setItem(key, JSON.stringify(map));
      setSaved(true);
    } catch {
      /* ignore storage errors */
    }
  };

  return (
    <div className="panel p-2.5 text-[13px]">
      <div className="mb-1 flex items-center justify-between">
        <strong className="font-[family-name:var(--font-pixel)] text-[14px] text-[var(--c-navy)]">
          Personal Workspace Notes — {name}
        </strong>
        <span className="text-[11px] text-[var(--c-ink-2)]">{saved ? "Saved locally" : "Local-only"}</span>
      </div>
      <textarea
        value={note}
        onChange={(e) => save(e.target.value)}
        placeholder="Jot down personal notes, ideas, or bookmarks for this project (stored in localStorage)…"
        aria-label={`Personal notes for ${name}`}
        className="w-full rounded p-2 text-[12.5px]"
        rows={2}
        style={{ background: "#fff", color: "#141720", border: "1px solid var(--c-rule)" }}
      />
    </div>
  );
}

function FactRow({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="font-semibold">{label}</dt>
      <dd className="m-0">{value}</dd>
    </>
  );
}
