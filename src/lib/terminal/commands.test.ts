import { describe, expect, it } from "vitest";
import { BANNER, complete, execute, resolveOpenTarget, type TermContext } from "./commands";
import { featuredProjects } from "@/data/projects";
import { computeStats } from "@/lib/github-stats";

const ctx = (over: Partial<TermContext> = {}): TermContext => ({
  stats: computeStats(),
  history: [],
  now: new Date("2026-12-18T10:00:00Z"),
  uptimeMs: 5000,
  ...over,
});
const text = (input: string, c = ctx()) =>
  execute(input, c)
    .lines.map((l) => l.text)
    .join("\n");

describe("ADWAITH.OS terminal commands", () => {
  it("help lists every required command", () => {
    const t = text("help");
    for (const c of [
      "help",
      "whoami",
      "about",
      "projects",
      "skills",
      "github",
      "resume",
      "contact",
      "journey",
      "clear",
      "neofetch",
      "date",
      "open",
    ]) {
      expect(t).toContain(c);
    }
  });

  it("whoami reports Adwaith Krishna S identity and leadership", () => {
    const t = text("whoami");
    expect(t).toContain("adwaith@adwaith-os");
    expect(t).toContain("Adwaith Krishna S");
    expect(t).toContain("College of Engineering Kidangoor");
    expect(t).toContain("IEDC IPR & Research Lead");
    expect(t).toContain("IEEE IAS Vice Chair");
  });

  it("neofetch computes repo counts from GitHub data and includes ASCII banner", () => {
    const stats = computeStats();
    const t = text("neofetch");
    expect(t).toContain(`${stats.originalRepos} public repos`);
    expect(t).toContain("ADWAITH.OS");
    expect(BANNER).toHaveLength(5);
  });

  it("application commands trigger their respective application windows", () => {
    expect(execute("about", ctx()).effects).toEqual([{ type: "open", target: "about" }]);
    expect(execute("projects", ctx()).effects).toEqual([{ type: "open", target: "projects" }]);
    expect(execute("skills", ctx()).effects).toEqual([{ type: "open", target: "skills" }]);
    expect(execute("github", ctx()).effects).toEqual([{ type: "open", target: "github" }]);
    expect(execute("resume", ctx()).effects).toEqual([{ type: "open", target: "resume" }]);
    expect(execute("contact", ctx()).effects).toEqual([{ type: "open", target: "contact" }]);
    expect(execute("journey", ctx()).effects).toEqual([{ type: "open", target: "journey" }]);
  });

  it("projects lists all 8 featured projects", () => {
    const t = text("projects");
    for (const p of featuredProjects) {
      expect(t).toContain(p.slug);
      expect(t).toContain(p.name);
    }
  });

  it("open resolves slugs, repo names, legacy aliases, and apps; hidden apps stay unreachable", () => {
    expect(resolveOpenTarget("sentinel-ci")).toBe("project:sentinel-ci");
    expect(resolveOpenTarget("FlowRoute.exe")).toBe("project:flowroute");
    expect(resolveOpenTarget("skin-care")).toBe("project:dermaai");
    expect(resolveOpenTarget("dermaassist")).toBe("project:dermaai");
    expect(resolveOpenTarget("about")).toBe("about");
    expect(resolveOpenTarget("hidden")).toBeNull();
    expect(resolveOpenTarget("adwaith-core")).toBeNull();
    expect(resolveOpenTarget("snake")).toBeNull();
    expect(resolveOpenTarget("nonexistent")).toBeNull();
    expect(text("open nonexistent")).toContain("404:");
  });

  it("date, theme, and fun commands behave cleanly", () => {
    expect(text("date")).toContain("2026");
    expect(execute("theme schematic", ctx()).effects).toEqual([{ type: "wallpaper", name: "schematic" }]);
    expect(execute("snake", ctx()).effects).toEqual([{ type: "open", target: "snake" }]);
    expect(execute("rm -rf /", ctx()).effects).toEqual([{ type: "effect", name: "bsod" }]);
    expect(execute("sudo rm -rf /", ctx()).effects).toBeUndefined();
    expect(execute("shutdown", ctx()).effects).toEqual([{ type: "effect", name: "shutdown" }]);
    expect(execute("reboot", ctx()).effects).toEqual([{ type: "effect", name: "restart" }]);
  });

  it("hidden files show only with -a and reveal easter egg hints", () => {
    expect(text("ls")).not.toContain(".secret");
    expect(text("ls -a")).toContain(".secret");
    expect(text("cat .secret")).toContain("Recycle Bin");
  });

  it("clear, exit, unknown commands, tab completion, and history work", () => {
    expect(execute("clear", ctx()).effects).toEqual([{ type: "clear" }]);
    expect(execute("exit", ctx()).effects).toEqual([{ type: "close" }]);
    expect(text("frobnicate")).toContain("is not recognized");
    expect(complete("ne")).toEqual(["neofetch"]);
    expect(complete("open fl")).toContain("flowroute");
    expect(text("history", ctx({ history: ["help", "whoami"] }))).toMatch(/1\s+help[\s\S]*2\s+whoami/);
  });
});
