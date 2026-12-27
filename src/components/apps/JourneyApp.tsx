"use client";

import { useMemo } from "react";
import { journeyMilestones } from "@/data/journey";
import { projectByRepo, projectBySlug } from "@/data/projects";
import { githubSnapshot } from "@/lib/github-stats";
import { githubUrl } from "@/lib/links";
import { useWm } from "@/components/os/WindowManager";
import { ExtLink } from "@/components/ui";
import { Pane, SectionTitle } from "./common";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const CAT_BADGE: Record<(typeof journeyMilestones)[number]["category"], { label: string; status: "LIVE" | "DEMO" | "HARDWARE" | "EXPERIMENTAL" }> = {
  education: { label: "EDUCATION", status: "DEMO" },
  leadership: { label: "LEADERSHIP", status: "LIVE" },
  hackathon: { label: "HACKATHON", status: "HARDWARE" },
  rnd: { label: "R&D", status: "EXPERIMENTAL" },
  learning: { label: "LEARNING", status: "DEMO" },
};

export function JourneyApp() {
  const { open } = useWm();

  const repoEntries = useMemo(() => {
    return githubSnapshot.repos
      .filter((r) => !r.fork && r.name !== "adwGlitch")
      .map((r) => {
        const d = new Date(r.createdAt);
        const matched = projectByRepo(r.name);
        return {
          sortKey: r.createdAt,
          dateStr: `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`,
          name: matched?.name ?? r.name,
          repo: r.name,
          slug: matched?.slug,
          detail: r.description ?? matched?.tagline ?? r.language ?? undefined,
        };
      })
      .sort((a, b) => b.sortKey.localeCompare(a.sortKey));
  }, []);

  return (
    <Pane label="Engineering Journey">
      <h1 className="!mb-1 !text-[22px]">JOURNEY.exe</h1>
      <p className="!mt-0 text-[14px]">
        Education, IEEE &amp; IEDC leadership, hackathon builds, research initiatives, and verified GitHub repository
        creation dates. Missing dates stay configurable rather than guessed.
      </p>

      <SectionTitle>Academic, leadership &amp; engineering milestones</SectionTitle>
      <ol className="m-0 mt-3 list-none border-l-2 border-[var(--c-navy-2)] pl-5" style={{ maxWidth: "none" }}>
        {journeyMilestones.map((m) => {
          const badge = CAT_BADGE[m.category];
          return (
            <li key={m.id} className="relative pb-5">
              <span
                aria-hidden="true"
                className="absolute -left-[29px] top-1.5 h-3 w-3 bg-[var(--c-green)]"
                style={{ boxShadow: "0 0 0 2px var(--c-paper)" }}
              />
              <div className="flex flex-wrap items-center gap-2">
                <span className="pill !py-0 !text-[10.5px]" data-status={badge.status}>
                  {badge.label}
                </span>
                <span className="label-px !text-[11.5px]">{m.date ?? m.dateLabel}</span>
              </div>
              <h3 className="!mb-0 !mt-1 !text-[17px] text-[var(--c-navy)]">{m.title}</h3>
              <p className="!m-0 text-[13px] font-medium text-[var(--c-green)]">{m.organization}</p>
              <p className="!mb-0 !mt-1 text-[14px] text-[var(--c-ink)]">{m.description}</p>
              {m.relatedProjects?.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {m.relatedProjects.map((slug) => {
                    const p = projectBySlug(slug);
                    return p ? (
                      <button
                        key={slug}
                        type="button"
                        className="btn btn-sm"
                        onClick={() => open(`project:${p.slug}`)}
                      >
                        Open {p.name}
                      </button>
                    ) : null;
                  })}
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      <SectionTitle>Verified GitHub repository timeline (@adwGlitch)</SectionTitle>
      <p className="!mt-0 text-[13.5px] text-[var(--c-ink-2)]">
        Account created {new Date(githubSnapshot.user.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })} ·{" "}
        {repoEntries.length} original public repositories ordered newest first from the GitHub API snapshot.
      </p>
      <ol className="m-0 mt-3 list-none border-l-2 border-[var(--c-green)] pl-5" style={{ maxWidth: "none" }}>
        {repoEntries.slice(0, 12).map((e) => (
          <li key={e.repo} className="relative pb-3.5">
            <span
              aria-hidden="true"
              className="absolute -left-[28px] top-1.5 h-2.5 w-2.5 bg-[var(--c-navy)]"
              style={{ boxShadow: "0 0 0 2px var(--c-paper)" }}
            />
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <span className="label-px !text-[11.5px]">{e.dateStr}</span>
              {e.slug ? (
                <button
                  type="button"
                  className="font-semibold underline"
                  style={{ color: "var(--c-link)" }}
                  onClick={() => open(`project:${e.slug}`)}
                >
                  {e.name}
                </button>
              ) : (
                <ExtLink href={githubUrl(e.repo)!} className="font-semibold">
                  {e.name}
                </ExtLink>
              )}
            </div>
            {e.detail ? <p className="!mb-0 !mt-0.5 text-[13px] text-[var(--c-ink-2)]">{e.detail}</p> : null}
          </li>
        ))}
      </ol>
    </Pane>
  );
}
