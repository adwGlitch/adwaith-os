import { profile } from "@/data/profile";
import { featuredProjects, projectByRepo, projectBySlug, projects, visibleProjects } from "@/data/projects";
import { skillGroups } from "@/data/skills";
import { journeyMilestones } from "@/data/journey";
import { APPS, HIDDEN_APP_IDS, appById, appByPath } from "@/lib/apps-meta";
import type { SiteStats } from "@/lib/github-stats";
import { osName, osVersion } from "@/lib/site";

export interface TermLine {
  text: string;
  kind?: "out" | "err" | "dim" | "accent" | "ok";
  href?: string;
}

export type TermEffect =
  | { type: "open"; target: string; props?: Record<string, unknown> }
  | { type: "clear" }
  | { type: "effect"; name: "bsod" | "matrix" | "shutdown" | "restart" }
  | { type: "wallpaper"; name: "silicon" | "slate" | "schematic" | "horizon" }
  | { type: "close" };

export interface TermResult {
  lines: TermLine[];
  effects?: TermEffect[];
}

export interface TermContext {
  stats: SiteStats;
  history: string[];
  now: Date;
  uptimeMs: number;
}

export const PROMPT = "C:\\ADWAITH>";

const out = (text: string, kind: TermLine["kind"] = "out"): TermLine => ({ text, kind });
const blank = (): TermLine => out("");

const HELP: Array<[string, string]> = [
  ["help", "list available commands"],
  ["whoami", "owner identity, affiliations & leadership"],
  ["about", "open ABOUT.exe & print bio summary"],
  ["projects", "open PROJECTS.exe & list flagship systems"],
  ["skills", "open SKILLS.exe & print skill domains"],
  ["journey", "open JOURNEY.exe & print milestones"],
  ["github", "open GITHUB.exe & show @adwGlitch stats"],
  ["resume", "open RESUME.exe"],
  ["contact", "open CONTACT.exe & print public links"],
  ["neofetch", "ADWAITH.OS system summary"],
  ["date", "current date and time"],
  ["open <app>", "launch any application or project window"],
  ["clear", "clear terminal output (Ctrl+L)"],
  ["ls / cat", "inspect virtual workspace files"],
  ["theme <name>", "switch wallpaper (silicon|slate|schematic|horizon)"],
  ["snake / coffee", "fun extras & hidden mini-game"],
];

const LETTERS: Record<string, string[]> = {
  A: ["    _    ", "   / \\   ", "  / _ \\  ", " / ___ \\ ", "/_/   \\_\\"],
  D: [" ____  ", "|  _ \\ ", "| | | |", "| |_| |", "|____/ "],
  W: ["__        __", "\\ \\      / /", " \\ \\ /\\ / / ", "  \\ V  V /  ", "   \\_/\\_/   "],
  I: [" ___ ", "|_ _|", " | | ", " | | ", "|___|"],
  T: [" _____ ", "|_   _|", "  | |  ", "  | |  ", "  |_|  "],
  H: [" _   _ ", "| | | |", "| |_| |", "|  _  |", "|_| |_|"],
};

export const BANNER: string[] = Array.from({ length: 5 }, (_, row) =>
  [..."ADWAITH"].map((ch) => LETTERS[ch][row]).join(" "),
);

const FILES = ["about.md", "skills.txt", "contact.txt", "affiliations.txt", "projects\\"];

const aboutLines = (): TermLine[] => [
  out(`${profile.displayName} — ${profile.role}`, "accent"),
  out(`${profile.status} · ${profile.institution}`),
  out(profile.introQuote),
  out(`Leadership: ${profile.leadership.map((l) => l.title).join(" · ")}`, "dim"),
];

const skillsLines = (): TermLine[] =>
  skillGroups.flatMap((g) => [
    out(g.group, "accent"),
    out("  " + g.skills.map((s) => s.name).join(", ")),
  ]);

const contactLines = (): TermLine[] => [
  out("ADWAITH.OS Contact Endpoints", "accent"),
  { text: `github    ${profile.github.url}`, kind: "out", href: profile.github.url },
  { text: `linkedin  ${profile.linkedin}`, kind: "out", href: profile.linkedin },
  out(`email     ${profile.email ?? profile.emailPlaceholder}`, "dim"),
];

function projectLines(slug: string): TermLine[] | null {
  const p = projectBySlug(slug) ?? projectByRepo(slug);
  if (!p) return null;
  return [
    out(`${p.exe}  [${p.status}]`, "accent"),
    out(p.tagline),
    out(`stack: ${p.stack.join(", ")}`, "dim"),
    out(p.repoAccessible && p.githubUrl ? `repo:  ${p.githubUrl}` : `repo:  ${p.repoPlaceholder}`, "dim"),
    ...(p.demoUrl ? [out(`demo:  ${p.demoUrl}`, "ok")] : []),
    out(`type: open ${p.slug}   to launch ${p.exe}`, "dim"),
  ];
}

/** Resolve a typed name to an application or project window target, excluding hidden easter eggs. */
export function resolveOpenTarget(name: string): string | null {
  const n = name.toLowerCase().replace(/\.exe$/, "").replace(/^\/+/, "");
  if (!n) return null;
  if (n === "dermaassist" && projectBySlug("dermaai")) return "project:dermaai";
  if (projectBySlug(n)) return `project:${n}`;
  const byRepo = projectByRepo(n);
  if (byRepo) return `project:${byRepo.slug}`;
  const byName = projects.find(
    (p) => p.name.toLowerCase().replace(/[\s-]+/g, "") === n.replace(/[\s-]+/g, ""),
  );
  if (byName) return `project:${byName.slug}`;

  const alias: Record<string, string> = {
    sysinfo: "sysinfo",
    system: "sysinfo",
    system_info: "sysinfo",
    "system-info": "sysinfo",
    "my-computer": "sysinfo",
    me: "about",
    "how-i-build": "howibuild",
    how_i_build: "howibuild",
    "recycle-bin": "recycle",
    recyclebin: "recycle",
    bin: "recycle",
    explorer: "files",
    file: "files",
    note: "notes",
    calc: "calculator",
    cal: "calendar",
    tasks: "taskmgr",
    "task-manager": "taskmgr",
    taskmanager: "taskmgr",
    config: "settings",
    "2048": "game2048",
    game: "games",
    games: "games",
  };
  if (alias[n]) return alias[n];
  if (appById(n) && !HIDDEN_APP_IDS.has(n)) return n;
  const byPath = appByPath(n);
  if (byPath && !HIDDEN_APP_IDS.has(byPath.id)) return byPath.id;
  return null;
}

const FORTUNES = [
  "Every circuit tells a story. Every line of code builds a system.",
  "Ground truth beats synthetic certainty — validate sensors, models, and assumptions.",
  "Hardware meets intelligence when constraints are treated as design inputs.",
  "Tip: Right-click the desktop to switch wallpapers or inspect properties.",
];

export function execute(raw: string, ctx: TermContext): TermResult {
  const input = raw.trim();
  if (!input) return { lines: [] };
  const [cmdRaw, ...args] = input.split(/\s+/);
  const cmd = cmdRaw.toLowerCase();
  const rest = args.join(" ");

  if (
    /^rm\s+-[a-z]*r[a-z]*f?[a-z]*\s+(\/|\*|~|\/\*)\s*$/i.test(input) ||
    /^del\s+\/s\s+\/q\s+c:\\?\s*$/i.test(input)
  ) {
    return {
      lines: [out("removing /sys/ece, /ai/weights, /adwaith.os …", "err")],
      effects: [{ type: "effect", name: "bsod" }],
    };
  }

  switch (cmd) {
    case "help":
    case "?": {
      const w = Math.max(...HELP.map(([c]) => c.length)) + 2;
      return {
        lines: [
          out(`${osName} Shell Commands:`, "accent"),
          ...HELP.map(([c, d]) => out(`  ${c.padEnd(w)}${d}`)),
          blank(),
          out("Tip: Tab completes commands/apps, ↑/↓ navigates history.", "dim"),
        ],
      };
    }

    case "whoami":
      return {
        lines: [
          out("adwaith@adwaith-os", "accent"),
          out(`${profile.name} — ${profile.status}`),
          out(`Institution:  ${profile.institution}`),
          out(`Leadership:   ${profile.leadership.map((l) => l.title).join(" · ")}`),
          out(`Affiliations: ${profile.affiliations.map((a) => a.name).join(" · ")}`),
        ],
      };

    case "about":
      return {
        lines: [...aboutLines(), out("Launching ABOUT.exe …", "ok")],
        effects: [{ type: "open", target: "about" }],
      };

    case "projects": {
      const w = Math.max(...featuredProjects.map((p) => p.slug.length)) + 2;
      const other = visibleProjects.filter((p) => !p.featured);
      return {
        lines: [
          out(`Featured Builds (${featuredProjects.length}) · Launching PROJECTS.exe …`, "accent"),
          ...featuredProjects.map((p) => out(`  ${p.slug.padEnd(w)}${p.status.padEnd(16)}${p.name}`)),
          ...(args.includes("--all") || args.includes("-a")
            ? [
                blank(),
                out(`Additional Cataloged Projects (${other.length}):`, "accent"),
                ...other.map((o) => out(`  ${o.slug.padEnd(w + 6)}${o.status.padEnd(16)}${o.name}`, "dim")),
              ]
            : [out("  (try: projects --all, or open <slug|repo> to inspect any project window)", "dim")]),
        ],
        effects: [{ type: "open", target: "projects" }],
      };
    }

    case "skills":
      return {
        lines: [...skillsLines(), out("Launching SKILLS.exe …", "ok")],
        effects: [{ type: "open", target: "skills" }],
      };

    case "journey":
      return {
        lines: [
          out("Milestones & Timeline — Launching JOURNEY.exe …", "accent"),
          ...journeyMilestones.map((m) => out(`  • ${m.title} (${m.organization})`)),
        ],
        effects: [{ type: "open", target: "journey" }],
      };

    case "github": {
      const langs = ctx.stats.languages.slice(0, 4).map(([l, n]) => `${l} (${n})`).join(", ");
      return {
        lines: [
          { text: profile.github.url, kind: "accent", href: profile.github.url },
          out(`${ctx.stats.originalRepos} original public repos, ${ctx.stats.forks} fork — synced from GitHub API`),
          out(`Top languages: ${langs}`, "dim"),
          out("Launching GITHUB.exe …", "ok"),
        ],
        effects: [{ type: "open", target: "github" }],
      };
    }

    case "resume":
      return {
        lines: [out("Launching RESUME.exe …", "ok")],
        effects: [{ type: "open", target: "resume" }],
      };

    case "contact":
      return {
        lines: [...contactLines(), out("Launching CONTACT.exe …", "ok")],
        effects: [{ type: "open", target: "contact" }],
      };

    case "welcome":
      return {
        lines: [out("Launching WELCOME.exe …", "ok")],
        effects: [{ type: "open", target: "welcome" }],
      };

    case "sysinfo":
      return {
        lines: [out("Launching SYSTEM_INFO.exe …", "ok")],
        effects: [{ type: "open", target: "sysinfo" }],
      };

    case "clear":
    case "cls":
      return { lines: [], effects: [{ type: "clear" }] };

    case "neofetch": {
      const info: Array<[string, string]> = [
        ["OS", `${osName} v${osVersion}`],
        ["Host", profile.institution],
        ["Owner", profile.name],
        ["Role", profile.role],
        ["Lead", "IEDC IPR & Research Lead · IEEE IAS Vice Chair"],
        ["Domains", "Embedded/IoT · AI/ML · Robotics · Signal Processing"],
        ["GitHub", `@${profile.github.user} (${ctx.stats.originalRepos} public repos)`],
        ["Shell", "ADWAITH.OS Command Interpreter"],
      ];
      return {
        lines: [
          ...BANNER.map((l) => out(l, "accent")),
          blank(),
          ...info.map(([k, v]) => out(`${(k + ":").padEnd(10)}${v}`)),
          blank(),
          out("Hint: try ↑ ↑ ↓ ↓ ← → ← → B A on the desktop, or type `snake`.", "dim"),
        ],
      };
    }

    case "status":
      return {
        lines: [
          out(`${osName} Status`, "accent"),
          out(`  version   v${osVersion}`),
          out(`  uptime    ${Math.max(1, Math.round(ctx.uptimeMs / 1000))}s in terminal`),
          out(`  projects  ${featuredProjects.length} featured · ${visibleProjects.length} cataloged projects`),
          out(`  github    ${ctx.stats.originalRepos} original repos (snapshot ${ctx.stats.generatedAt.slice(0, 10)})`),
        ],
      };

    case "ls":
    case "dir": {
      const all = args.includes("-a") || args.includes("-la") || args.includes("/a");
      const files = all ? [...FILES, ".secret", ".arcade"] : FILES;
      return { lines: [out(" Directory of C:\\ADWAITH", "dim"), blank(), ...files.map((f) => out("  " + f))] };
    }

    case "cat":
    case "type": {
      const f = args[0]?.toLowerCase();
      if (!f) return { lines: [out("usage: cat <file>", "err")] };
      if (f === "about.md") return { lines: aboutLines() };
      if (f === "skills.txt") return { lines: skillsLines() };
      if (f === "contact.txt") return { lines: contactLines() };
      if (f === "affiliations.txt") {
        return {
          lines: [
            out("Affiliations & Leadership", "accent"),
            ...profile.affiliations.map((a) => out(`  • ${a.name} — ${a.detail}`)),
            ...profile.leadership.map((l) => out(`  ★ ${l.title} (${l.org})`, "ok")),
          ],
        };
      }
      if (f === ".secret") {
        return {
          lines: [
            out("Classified note found.", "ok"),
            out("Enter ↑ ↑ ↓ ↓ ← → ← → B A on the desktop (outside inputs) or inspect Recycle Bin.", "accent"),
          ],
        };
      }
      if (f === ".arcade") {
        return {
          lines: [
            out("Hidden ROM detected: CHIP_SNAKE.exe", "ok"),
            out("Type `snake` or `game` to boot it.", "accent"),
          ],
        };
      }
      const slug = f.replace(/^projects[\\/]/, "").replace(/\.md$/, "");
      const pl = projectLines(slug);
      if (pl) return { lines: pl };
      return { lines: [out(`cat: ${args[0]}: No such file or directory`, "err")] };
    }

    case "open":
    case "start": {
      if (!rest) {
        return { lines: [out("usage: open <app or project>   (e.g. open flowroute, open about, open skills)", "err")] };
      }
      const target = resolveOpenTarget(rest);
      if (!target) {
        return {
          lines: [out(`404: application or project not found: ${rest}`, "err"), out("Type `help` or `projects` to list targets.", "dim")],
        };
      }
      return { lines: [out(`Opening ${rest} …`, "ok")], effects: [{ type: "open", target }] };
    }

    case "theme":
    case "wallpaper": {
      const choice = (args[0] ?? "").toLowerCase();
      if (choice === "silicon" || choice === "slate" || choice === "schematic" || choice === "horizon") {
        return {
          lines: [out(`Switching desktop wallpaper to '${choice}' …`, "ok")],
          effects: [{ type: "wallpaper", name: choice }],
        };
      }
      return { lines: [out("usage: theme <silicon|slate|schematic|horizon>", "err")] };
    }

    case "snake":
    case "game":
    case "arcade":
      return {
        lines: [out("Booting hidden mini-game CHIP_SNAKE.exe …", "ok")],
        effects: [{ type: "open", target: "snake" }],
      };

    case "date":
      return { lines: [out(ctx.now.toString())] };

    case "echo":
      return { lines: [out(rest)] };

    case "history":
      return {
        lines: ctx.history.length
          ? ctx.history.map((h, i) => out(`  ${String(i + 1).padStart(3)}  ${h}`))
          : [out("(empty)", "dim")],
      };

    case "sudo":
      return { lines: [out("adwaith is not in the sudoers file. Try asking nicely with `coffee`.", "err")] };

    case "matrix":
      return { lines: [out("Entering signal matrix …", "ok")], effects: [{ type: "effect", name: "matrix" }] };

    case "bsod":
      return { lines: [out("Simulating fatal kernel panic …", "err")], effects: [{ type: "effect", name: "bsod" }] };

    case "konami":
      return {
        lines: [
          out("↑ ↑ ↓ ↓ ← → ← → B A", "accent"),
          out("(Press while focused on the desktop, not inside a text field.)", "dim"),
        ],
      };

    case "coffee":
      return { lines: [out("☕ 418 I'm a teapot — hardware lab espresso queue ready.", "ok")] };

    case "ping":
      return {
        lines: [
          out(`PING ${args[0] || "esp32-node.local"}: 32 bytes of telemetry`),
          out("Reply from sensor-node: time=4ms TTL=64 — link nominal.", "ok"),
        ],
      };

    case "shutdown":
    case "poweroff":
      return { lines: [out("Shutting down desktop services …", "accent")], effects: [{ type: "effect", name: "shutdown" }] };

    case "reboot":
    case "restart":
      return { lines: [out("Restarting ADWAITH.OS …", "accent")], effects: [{ type: "effect", name: "restart" }] };

    case "fortune": {
      const idx = Math.abs(Math.floor(ctx.now.getSeconds() + ctx.history.length)) % FORTUNES.length;
      return { lines: [out(FORTUNES[idx], "accent")] };
    }

    case "exit":
    case "quit":
      return { lines: [out("Session terminated.", "dim")], effects: [{ type: "close" }] };

    case "man":
      return { lines: [out(rest ? `No manual entry for ${rest}. Try: help` : "What manual page do you want? Try: help", "err")] };

    default:
      return { lines: [out(`'${cmdRaw}' is not recognized as a command. Type help to list commands.`, "err")] };
  }
}

const TOP_LEVEL = [
  "help",
  "whoami",
  "about",
  "projects",
  "skills",
  "journey",
  "github",
  "resume",
  "contact",
  "clear",
  "neofetch",
  "date",
  "open",
  "cat",
  "ls",
  "theme",
  "status",
  "history",
  "ping",
  "fortune",
  "reboot",
  "shutdown",
  "exit",
];

/** Tab completion for commands, open targets, themes, and files. */
export function complete(input: string): string[] {
  const parts = input.replace(/^\s+/, "").split(/\s+/);
  if (parts.length <= 1) {
    const p = (parts[0] ?? "").toLowerCase();
    return TOP_LEVEL.filter((c) => c.startsWith(p));
  }
  const cmd = parts[0].toLowerCase();
  const p = (parts[parts.length - 1] ?? "").toLowerCase();
  if (cmd === "open" || cmd === "start") {
    const names = [
      ...projects.map((x) => x.slug),
      ...APPS.filter((a) => !HIDDEN_APP_IDS.has(a.id)).map((a) => a.path),
    ];
    return [...new Set(names)].filter((n) => n.startsWith(p));
  }
  if (cmd === "theme" || cmd === "wallpaper") {
    return ["silicon", "slate", "schematic", "horizon"].filter((w) => w.startsWith(p));
  }
  if (cmd === "cat") {
    return [...FILES.map((f) => f.replace("\\", "")), ...projects.map((x) => x.slug)].filter((n) => n.startsWith(p));
  }
  return [];
}
