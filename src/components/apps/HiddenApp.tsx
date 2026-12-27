"use client";

import buildInfo from "@/data/build-info.json";
import { githubRepoUrl, osName, osVersion } from "@/lib/site";
import { useWm } from "@/components/os/WindowManager";
import { ArchitectureDiagram } from "@/components/diagrams/ArchitectureDiagram";
import { ExtLink, StatusPill, Tag } from "@/components/ui";
import { Pane, SectionTitle } from "./common";

const STACK = ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4", "Web Audio API", "Vitest", "Playwright", "axe-core"];

/** Hidden application & secret meta-project unlocked via Konami code, Recycle Bin, or /adwaith-core. */
export function HiddenApp() {
  const { open } = useWm();

  return (
    <Pane label="ADWAITH_CORE.exe — hidden project">
      <p className="label-px !mb-1">Secret Project Unlocked</p>
      <h1 className="!mt-0">ADWAITH_CORE.exe</h1>
      <div className="flex flex-wrap items-center gap-2">
        <StatusPill status="LIVE" />
        <span className="pill" data-status="EXPERIMENTAL">
          EASTER EGG · PROJECT ZERO
        </span>
      </div>

      <p className="text-[16px]">
        You discovered the hidden system kernel behind <b>{osName}</b> v{osVersion}. Rather than a static webpage, this
        portfolio itself is engineered as an interactive Windows 95/98-inspired personal computer: pure window-manager
        state reducer, lazy-loaded applications, WebAudio synthesized feedback, and live GitHub API telemetry.
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => open("snake")}>
          Launch Hidden Mini-Game (CHIP_SNAKE.exe)
        </button>
        <button type="button" className="btn btn-sm" onClick={() => open("sysinfo")}>
          Open SYSTEM_INFO.exe
        </button>
      </div>

      <SectionTitle>Secret Project Architecture</SectionTitle>
      <div className="bevel-in !shadow-none border border-[var(--c-rule)] bg-[var(--c-paper-2)] p-3">
        <ArchitectureDiagram
          label="ADWAITH.OS internal architecture"
          rows={[
            ["Typed Data Core | profile · projects · skills · journey · @adwGlitch snapshot"],
            ["Window Manager | pure reducer + z-index stack", "Desktop Shell | icons · context menu · notifications · boot"],
            ["Lazy Applications | WELCOME · PROJECTS · TERMINAL · GITHUB · CHIP_SNAKE"],
            ["Next.js 16 App Router | static deep links · SEO · mobile app launcher"],
          ]}
        />
      </div>

      <SectionTitle>Measured Build Telemetry</SectionTitle>
      <dl className="m-0 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-[14px]">
        <dt className="font-semibold">Source</dt>
        <dd className="m-0">
          {buildInfo.sourceFiles} files · {buildInfo.sourceLines.toLocaleString("en-US")} lines · {buildInfo.components} components
        </dd>
        <dt className="font-semibold">Tests</dt>
        <dd className="m-0">
          {buildInfo.unitTests} unit · {buildInfo.e2eTests} end-to-end
        </dd>
        <dt className="font-semibold">Built</dt>
        <dd className="m-0">
          {new Date(buildInfo.builtAt).toUTCString()}
          {buildInfo.commit ? ` · ${buildInfo.commit}` : ""}
        </dd>
      </dl>

      <SectionTitle>Technologies</SectionTitle>
      <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0" style={{ maxWidth: "none" }}>
        {STACK.map((s) => (
          <li key={s}>
            <Tag>{s}</Tag>
          </li>
        ))}
      </ul>

      <p className="mt-5">
        <ExtLink href={githubRepoUrl} variant="button">
          Visit @adwGlitch on GitHub
        </ExtLink>
      </p>
    </Pane>
  );
}
