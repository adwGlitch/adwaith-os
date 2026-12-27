"use client";

import { skillGroups, type Skill } from "@/data/skills";
import { projectBySlug } from "@/data/projects";
import { useWm } from "@/components/os/WindowManager";
import { Pane } from "./common";

const idSafe = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const FOCUS_STYLE: Record<Skill["focus"], { label: string; status: "LIVE" | "DEMO" | "EXPERIMENTAL" }> = {
  core: { label: "CORE", status: "LIVE" },
  active: { label: "ACTIVE", status: "DEMO" },
  exploring: { label: "EXPLORING", status: "EXPERIMENTAL" },
};

function Evidence({ slug }: { slug: string }) {
  const { open } = useWm();
  const p = projectBySlug(slug);
  if (!p) return null;
  return (
    <button
      type="button"
      className="pill cursor-pointer hover:bg-[#dce6f7]"
      data-kind="tag"
      onClick={() => open(`project:${p.slug}`)}
      title={`Open ${p.exe}`}
    >
      {p.name}
    </button>
  );
}

export function SkillsApp() {
  return (
    <Pane label="Skills">
      <h1>SKILLS.exe</h1>
      <p className="!mt-0">
        Organized across Embedded Systems, AI / ML, Software, and Engineering — linked directly to the projects and
        repositories where each capability is applied. No synthetic percentage bars are shown.
      </p>

      <div className="grid grid-cols-1 gap-x-6 gap-y-3 md:grid-cols-2">
        {skillGroups.map((g) => (
          <section key={g.group} className="groupbox" aria-labelledby={`sk-${idSafe(g.group)}`}>
            <h2 id={`sk-${idSafe(g.group)}`} className="groupbox-label !m-0 !text-[13.5px]">
              {g.group}
            </h2>
            <p className="!mb-3 !mt-0 text-[13px] text-[var(--c-ink-2)]">{g.summary}</p>
            <ul className="m-0 list-none space-y-2.5 p-0" style={{ maxWidth: "none" }}>
              {g.skills.map((s) => {
                const badge = FOCUS_STYLE[s.focus];
                return (
                  <li key={s.name} className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{s.name}</span>
                      <span className="pill !py-0 !text-[10.5px]" data-status={badge.status}>
                        {badge.label}
                      </span>
                    </div>
                    {s.note ? <p className="!m-0 text-[12px] text-[var(--c-ink-2)]">{s.note}</p> : null}
                    {s.evidence.length > 0 && (
                      <ul
                        className="m-0 flex list-none flex-wrap gap-1 p-0"
                        style={{ maxWidth: "none" }}
                        aria-label={`${s.name} used in`}
                      >
                        {s.evidence.map((e) => (
                          <li key={e}>
                            <Evidence slug={e} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </Pane>
  );
}
