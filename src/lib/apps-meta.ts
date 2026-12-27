import type { OpenSpec } from "@/lib/wm/types";
import type { Project } from "@/data/types";
import { projectBySlug } from "@/data/projects";

/** Pure metadata for every ADWAITH.OS desktop application. Components live in components/os/app-components.tsx. */
export interface AppMeta {
  id: string;
  title: string;
  icon: string;
  size: { w: number; h: number };
  /** URL segment for deep links: /welcome, /projects, /terminal … */
  path: string;
  /** Shown on the desktop when present */
  desktop?: { label: string; hero?: boolean };
  /** Where it appears in the Start menu */
  start?: "main" | "programs";
  blurb: string;
  /** Extra props passed to the app component */
  props?: Record<string, unknown>;
}

export const APPS: AppMeta[] = [
  {
    id: "welcome",
    title: "WELCOME.exe",
    icon: "welcome",
    size: { w: 780, h: 600 },
    path: "welcome",
    desktop: { label: "WELCOME.exe", hero: true },
    start: "main",
    blurb: "Start here — introduction, interests & quick links",
  },
  {
    id: "about",
    title: "ABOUT.exe",
    icon: "about",
    size: { w: 840, h: 600 },
    path: "about",
    desktop: { label: "ABOUT.exe" },
    start: "main",
    blurb: "Engineering journey, philosophy, learning goals & leadership",
  },
  {
    id: "projects",
    title: "PROJECTS.exe",
    icon: "folder",
    size: { w: 960, h: 650 },
    path: "projects",
    desktop: { label: "PROJECTS.exe" },
    start: "main",
    blurb: "Explorer for flagship builds, concepts & GitHub repositories",
    props: { tab: "featured" },
  },
  {
    id: "skills",
    title: "SKILLS.exe",
    icon: "chip",
    size: { w: 860, h: 600 },
    path: "skills",
    desktop: { label: "SKILLS.exe" },
    start: "programs",
    blurb: "Embedded Systems, AI/ML, Software & Engineering capabilities",
  },
  {
    id: "journey",
    title: "JOURNEY.exe",
    icon: "timeline",
    size: { w: 800, h: 620 },
    path: "journey",
    desktop: { label: "JOURNEY.exe" },
    start: "programs",
    blurb: "Timeline of ECE, IEEE, IEDC, hackathons & R&D milestones",
  },
  {
    id: "github",
    title: "GITHUB.exe",
    icon: "branch",
    size: { w: 940, h: 650 },
    path: "github",
    desktop: { label: "GITHUB.exe" },
    start: "main",
    blurb: "Public GitHub API integration for @adwGlitch",
  },
  {
    id: "resume",
    title: "RESUME.exe",
    icon: "doc",
    size: { w: 840, h: 640 },
    path: "resume",
    desktop: { label: "RESUME.exe" },
    start: "main",
    blurb: "HTML résumé viewer and print support",
  },
  {
    id: "contact",
    title: "CONTACT.exe",
    icon: "mail",
    size: { w: 660, h: 560 },
    path: "contact",
    desktop: { label: "CONTACT.exe" },
    start: "main",
    blurb: "GitHub, LinkedIn, contact links & message composer",
  },
  {
    id: "terminal",
    title: "TERMINAL.exe",
    icon: "terminal",
    size: { w: 780, h: 520 },
    path: "terminal",
    desktop: { label: "TERMINAL.exe" },
    start: "main",
    blurb: "Interactive ADWAITH.OS shell — try help, neofetch, open",
  },
  {
    id: "sysinfo",
    title: "SYSTEM_INFO.exe",
    icon: "computer",
    size: { w: 680, h: 580 },
    path: "system",
    desktop: { label: "SYSTEM_INFO.exe" },
    start: "programs",
    blurb: "OS info, owner details, technologies, display & sound settings",
  },
  {
    id: "settings",
    title: "SETTINGS.exe",
    icon: "gear",
    size: { w: 880, h: 620 },
    path: "settings",
    desktop: { label: "SETTINGS.exe" },
    start: "programs",
    blurb: "Personalization, Wallpaper Studio, theme, display, sound, storage & accessibility",
  },
  {
    id: "files",
    title: "FILE.exe",
    icon: "folder",
    size: { w: 920, h: 600 },
    path: "files",
    desktop: { label: "FILE.exe" },
    start: "programs",
    blurb: "Virtual filesystem explorer backed by IndexedDB",
  },
  {
    id: "notes",
    title: "NOTES.exe",
    icon: "doc",
    size: { w: 820, h: 580 },
    path: "notes",
    desktop: { label: "NOTES.exe" },
    start: "programs",
    blurb: "Markdown notes with debounced autosave & local persistence",
  },
  {
    id: "calculator",
    title: "CALCULATOR.exe",
    icon: "chip",
    size: { w: 420, h: 560 },
    path: "calculator",
    desktop: { label: "CALCULATOR.exe" },
    start: "programs",
    blurb: "Standard & scientific calculator with safe expression parser",
  },
  {
    id: "calendar",
    title: "CALENDAR.exe",
    icon: "timeline",
    size: { w: 820, h: 560 },
    path: "calendar",
    desktop: { label: "CALENDAR.exe" },
    start: "programs",
    blurb: "Month view calendar with local event storage",
  },
  {
    id: "taskmgr",
    title: "TASKMGR.exe",
    icon: "computer",
    size: { w: 720, h: 480 },
    path: "task-manager",
    desktop: { label: "TASKMGR.exe" },
    start: "programs",
    blurb: "Manage running ADWAITH.OS windows (simulated estimates)",
  },
  {
    id: "games",
    title: "GAMES.exe",
    icon: "game",
    size: { w: 920, h: 640 },
    path: "games",
    desktop: { label: "GAMES.exe" },
    start: "programs",
    blurb: "Classic Games Center — Solitaire, Minesweeper, Chess, Snake, Tic-Tac-Toe & 2048",
  },
  {
    id: "solitaire",
    title: "SOLITAIRE.exe",
    icon: "layers",
    size: { w: 860, h: 620 },
    path: "solitaire",
    blurb: "Klondike Solitaire with draw-one / draw-three & undo",
  },
  {
    id: "minesweeper",
    title: "MINESWEEPER.exe",
    icon: "gear",
    size: { w: 760, h: 580 },
    path: "minesweeper",
    blurb: "Classic Minesweeper with Beginner, Intermediate & Expert boards",
  },
  {
    id: "chess",
    title: "CHESS.exe",
    icon: "chip",
    size: { w: 720, h: 520 },
    path: "chess",
    blurb: "Local two-player Chess powered by chess.js",
  },
  {
    id: "tictactoe",
    title: "TICTACTOE.exe",
    icon: "folder",
    size: { w: 420, h: 460 },
    path: "tictactoe",
    blurb: "Tic-Tac-Toe (2-Player or vs optimal minimax AI)",
  },
  {
    id: "game2048",
    title: "2048.exe",
    icon: "rocket",
    size: { w: 440, h: 560 },
    path: "2048",
    blurb: "Classic 4×4 tile-merging puzzle with undo & touch swipe",
  },
  {
    id: "recycle",
    title: "Recycle Bin",
    icon: "bin",
    size: { w: 580, h: 460 },
    path: "recycle-bin",
    desktop: { label: "Recycle Bin" },
    blurb: "Deleted files, notes, and maybe something classified",
  },
  {
    id: "stack",
    title: "STACK.exe",
    icon: "layers",
    size: { w: 920, h: 620 },
    path: "stack",
    start: "programs",
    blurb: "Interactive map connecting technologies and projects",
  },
  {
    id: "howibuild",
    title: "HOW_I_BUILD.exe",
    icon: "gear",
    size: { w: 760, h: 560 },
    path: "how-i-build",
    start: "programs",
    blurb: "Hardware-to-AI engineering workflow",
  },
  // Hidden easter-egg apps: never listed in PUBLIC_PATHS or desktop
  {
    id: "hidden",
    title: "ADWAITH_CORE.exe",
    icon: "lock",
    size: { w: 780, h: 580 },
    path: "adwaith-core",
    blurb: "Secret project unlocked: ADWAITH.OS internals & Lab Zero",
  },
  {
    id: "snake",
    title: "CHIP_SNAKE.exe",
    icon: "game",
    size: { w: 540, h: 590 },
    path: "chip-snake",
    blurb: "Hidden retro silicon signal-routing mini-game",
  },
];

export const appById = (id: string): AppMeta | undefined => APPS.find((a) => a.id === id);
export const appByPath = (path: string): AppMeta | undefined => APPS.find((a) => a.path === path);

export const DESKTOP_APPS = APPS.filter((a) => a.desktop);

/** Hidden easter eggs are omitted from public navigation & sitemap. */
export const HIDDEN_APP_IDS = new Set(["hidden", "snake"]);
export const PUBLIC_PATHS = APPS.filter((a) => !HIDDEN_APP_IDS.has(a.id)).map((a) => a.path);

export function appSpec(id: string, propsOverride?: Record<string, unknown>): OpenSpec | null {
  const a = appById(id);
  if (!a) return null;
  return {
    id: a.id,
    appId: a.id,
    title: a.title,
    icon: a.icon,
    size: a.size,
    props: propsOverride ?? a.props,
  };
}

export const projectIcon = (p: Project): string => p.thumbnail.icon || "folder";

export function projectSpec(slug: string): OpenSpec | null {
  const p = projectBySlug(slug);
  if (!p) return null;
  return {
    id: `project:${p.slug}`,
    appId: "project",
    title: p.exe,
    icon: projectIcon(p),
    size: { w: 940, h: 670 },
    props: { slug: p.slug },
  };
}

/** Resolve any "open this" request (terminal, deep links, buttons) into a window spec. */
export function resolveSpec(target: string): OpenSpec | null {
  if (target.startsWith("project:")) return projectSpec(target.slice(8));
  return appSpec(target);
}
