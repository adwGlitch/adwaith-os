"use client";

import type { Project, ProjectThumbnail } from "@/data/types";
import { folderById } from "@/data/projects";
import { useWm } from "@/components/os/WindowManager";
import { PixelIcon } from "@/components/os/PixelIcon";
import { ExtLink, StatusPill, Tag } from "@/components/ui";
import { projectIcon } from "@/lib/apps-meta";

const TONE_HEX: Record<ProjectThumbnail["tone"], { bg: string; accent: string }> = {
  navy: { bg: "#0e2554", accent: "#2557a7" },
  green: { bg: "#144d37", accent: "#245c4b" },
  teal: { bg: "#1b4d5c", accent: "#2d8d88" },
  amber: { bg: "#6b3d00", accent: "#8a5308" },
  purple: { bg: "#44318a", accent: "#5d46b2" },
  slate: { bg: "#3b4152", accent: "#545b6e" },
};

export function ProjectCard({ project: p }: { project: Project }) {
  const { open } = useWm();
  const folder = folderById(p.category);
  const tone = TONE_HEX[p.thumbnail.tone];
  const hero = p.screenshots?.[0];

  return (
    <article
      className="panel flex min-w-0 flex-col gap-2.5 p-3"
      aria-labelledby={`pc-${p.slug}`}
      data-slug={p.slug}
    >
      {/* Retro visual thumbnail */}
      <div
        className="bevel-in relative overflow-hidden"
        style={{
          height: 112,
          backgroundColor: tone.bg,
          backgroundImage: hero
            ? undefined
            : `repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0 1px, transparent 1px 16px), repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0 1px, transparent 1px 24px)`,
        }}
      >
        {hero ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={hero.src}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 px-3 text-center text-white">
            <PixelIcon name={projectIcon(p)} size={36} />
            <span className="font-[family-name:var(--font-mono)] text-[11.5px] tracking-wide text-white/95">
              {p.repo ? `@adwGlitch/${p.repo}` : "R&D Concept"}
            </span>
          </div>
        )}

        <div
          className="absolute left-1.5 top-1.5 flex items-center gap-1 px-1.5 py-0.5 font-[family-name:var(--font-pixel)] text-[11px] text-white"
          style={{ backgroundColor: tone.bg, border: "1px solid rgba(255,255,255,0.65)" }}
        >
          <span>{p.thumbnail.badge}</span>
          {p.featured ? <span>· FEATURED</span> : null}
        </div>

        <div
          className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10.5px] text-white"
          style={{ backgroundColor: tone.bg, border: "1px solid rgba(255,255,255,0.5)" }}
        >
          {folder?.shortLabel ?? p.category}
        </div>
      </div>

      {/* Header & badges */}
      <div className="flex items-start gap-2.5">
        <PixelIcon name={projectIcon(p)} size={28} />
        <div className="min-w-0 flex-1">
          <h3 id={`pc-${p.slug}`} className="!m-0 !text-[17px] leading-tight text-[var(--c-navy)]">
            {p.name}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <StatusPill status={p.status} />
            <span className="label-px !text-[10.5px]">{p.exe}</span>
          </div>
        </div>
      </div>

      {p.attribution ? (
        <p className="!m-0">
          <span className="pill !whitespace-normal !py-0.5 !text-[11px]" data-kind="own">
            {p.attribution.label}
          </span>
        </p>
      ) : null}

      <p className="!m-0 text-[13.5px] leading-snug text-[var(--c-ink)]">{p.tagline}</p>

      <ul className="m-0 flex list-none flex-wrap gap-1 p-0" style={{ maxWidth: "none" }} aria-label="Technologies used">
        {p.stack.slice(0, 5).map((s) => (
          <li key={s}>
            <Tag>{s}</Tag>
          </li>
        ))}
        {p.stack.length > 5 ? (
          <li>
            <Tag>+{p.stack.length - 5}</Tag>
          </li>
        ) : null}
      </ul>

      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => open(`project:${p.slug}`)}
        >
          Open {p.name}
        </button>

        {p.demoUrl ? (
          <ExtLink href={p.demoUrl} variant="button" className="btn-sm">
            Live Demo
          </ExtLink>
        ) : null}

        {p.repoAccessible && p.githubUrl ? (
          <ExtLink href={p.githubUrl} variant="button" className="btn-sm">
            GitHub
          </ExtLink>
        ) : p.repo ? (
          <span className="label-px !text-[10.5px] text-[var(--c-ink-2)]">Repo private/pending</span>
        ) : (
          <span className="label-px !text-[10.5px] text-[var(--c-ink-2)]">Concept only</span>
        )}
      </div>
    </article>
  );
}
