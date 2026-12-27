"use client";

import { exploring, profile } from "@/data/profile";
import { featuredProjects, visibleProjects } from "@/data/projects";
import { skillGroups } from "@/data/skills";
import { useWm } from "@/components/os/WindowManager";
import { useSiteStats } from "@/components/os/SiteContext";
import { PixelIcon } from "@/components/os/PixelIcon";
import { Tag } from "@/components/ui";
import { Monogram, Pane } from "./common";

export function WelcomeApp() {
  const { open } = useWm();
  const stats = useSiteStats();

  return (
    <Pane label="Welcome to ADWAITH.OS">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {profile.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.photo.src}
            alt={profile.photo.alt}
            width={96}
            height={96}
            className="h-24 w-24 shrink-0 object-cover"
          />
        ) : (
          <Monogram size={96} />
        )}
        <div className="min-w-0">
          <p className="label-px m-0">Welcome to ADWAITH.OS</p>
          <h1 className="!mb-1 !mt-1">{profile.displayName}</h1>
          <p className="m-0 font-[family-name:var(--font-pixel)] text-[17px] text-[var(--c-green)]">
            {profile.role}
          </p>
          <p className="m-0 mt-0.5 text-[13.5px] text-[var(--c-ink-2)]">{profile.institution}</p>
          <p className="!mt-3 text-[15.5px]">“{profile.introQuote}”</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={() => open("projects")}>
          <PixelIcon name="folder" size={18} /> PROJECTS.exe
        </button>
        <button type="button" className="btn" onClick={() => open("about")}>
          <PixelIcon name="about" size={18} /> ABOUT.exe
        </button>
        <button type="button" className="btn" onClick={() => open("skills")}>
          <PixelIcon name="chip" size={18} /> SKILLS.exe
        </button>
        <button type="button" className="btn" onClick={() => open("journey")}>
          <PixelIcon name="timeline" size={18} /> JOURNEY.exe
        </button>
        <button type="button" className="btn" onClick={() => open("terminal")}>
          <PixelIcon name="terminal" size={18} /> TERMINAL.exe
        </button>
        <button type="button" className="btn" onClick={() => open("contact")}>
          <PixelIcon name="mail" size={18} /> CONTACT.exe
        </button>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-4" role="list" aria-label="At a glance">
        {[
          { k: `${featuredProjects.length}`, v: "featured builds", sub: `${visibleProjects.length} total in PROJECTS.exe` },
          { k: `${stats.originalRepos}`, v: "public repositories", sub: "from @adwGlitch on GitHub" },
          { k: `${skillGroups.length}`, v: "core domains", sub: "Embedded · AI · Software · ECE" },
          { k: `${profile.leadership.length}`, v: "leadership roles", sub: "IEDC & IEEE IAS CEK" },
        ].map((s) => (
          <div key={s.v} role="listitem" className="panel p-3">
            <p className="m-0 font-[family-name:var(--font-pixel)] text-[22px] leading-tight text-[var(--c-navy)]">{s.k}</p>
            <p className="m-0 text-[13px] font-medium">{s.v}</p>
            <p className="m-0 text-[12px] text-[var(--c-ink-2)]">{s.sub}</p>
          </div>
        ))}
      </div>

      <h2 className="!mt-6">Current engineering interests</h2>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0" style={{ maxWidth: "none" }}>
        {exploring.map((x) => (
          <li key={x.key}>
            <button
              type="button"
              className="btn btn-sm"
              title={x.blurb}
              onClick={() => open("projects", { tab: "featured", tag: x.key })}
            >
              {x.label}
            </button>
          </li>
        ))}
      </ul>
      <ul className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0" style={{ maxWidth: "none" }} aria-label="Identity disciplines">
        {profile.roles.map((r) => (
          <li key={r}>
            <Tag>{r}</Tag>
          </li>
        ))}
      </ul>

      <div className="groupbox mt-6" role="note">
        <span className="groupbox-label">Using ADWAITH.OS</span>
        <ul className="!my-0">
          <li>Single-click a desktop icon to select it, and double-click (or press Enter) to open it.</li>
          <li>Right-click the desktop to switch wallpapers, toggle CRT scanlines, mute/unmute UI audio, or launch apps.</li>
          <li>
            Open <b>TERMINAL.exe</b> and run <code>help</code>, <code>neofetch</code>, or <code>open flowroute</code>.
          </li>
          <li>
            Leadership &amp; communities: <b>IEDC IPR &amp; Research Lead</b> · <b>IEEE IAS Vice Chair</b> · <b>VAZA</b>.
          </li>
        </ul>
      </div>
    </Pane>
  );
}
