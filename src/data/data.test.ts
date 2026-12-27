import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { PROJECT_FOLDERS, featuredProjects, projects, visibleProjects } from "./projects";
import { skillGroups } from "./skills";
import { stackTree } from "./stack";
import { profile } from "./profile";
import { resume } from "./resume";
import { githubSnapshot } from "@/lib/github-stats";

const allSlugs = new Set(projects.map((p) => p.slug));
const repoNames = new Set(githubSnapshot.repos.map((r) => r.name));

const REQUIRED_AUDIT_REPOS = [
  "democalc2",
  "Location-mapping",
  "finance-app",
  "Electra",
  "convertpro",
  "port",
  "track",
  "EduCircuit",
  "Nexus_ai",
  "game.o",
  "smartiotcollar",
  "Reminder",
  "backend",
  "password-strength-analyzer",
  "vulnerability-scanner",
  "phishing-email-detector",
  "secure-login-system",
  "Quiz",
  "Reminderr",
  "JARVIS-AI-Assistant",
  "farmguardai",
  "health",
  "FUTURE_PE_01",
  "FUTURE_PE_02",
  "FUTURE_PE_03",
  "tinker",
  "FlowRoute",
  "codexxx",
  "nightline",
  "adwGlitch",
  "vlsi_watertank",
  "aiagent",
  "Agent_Tester",
  "Pushup_Game",
  "skin-care",
  "bio_ele",
  "ayurveda",
  "dsp_project",
  "register_web",
  "birthday",
  "Fitness",
  "FitCare",
  "silent-lip-reader",
  "cattle-health",
];

const VERIFIED_DEMO_URLS = new Set([
  "https://flow-route.vercel.app",
  "https://electra-sigma.vercel.app",
  "https://finance-app-ochre-rho.vercel.app",
  "https://health-detection-gamma.vercel.app",
  "https://remindsync.vercel.app",
  "https://vlsi-watertank.vercel.app",
  "https://fitcare-gym.vercel.app",
]);

describe("ADWAITH.OS project catalog integrity", () => {
  it("slugs and repository names contain zero duplicates", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);

    const nonNullRepos = projects.map((p) => p.repo).filter((r): r is string => Boolean(r));
    expect(new Set(nonNullRepos).size).toBe(nonNullRepos.length);
  });

  it("defines all 8 required Project Explorer desktop folders", () => {
    expect(PROJECT_FOLDERS.map((f) => f.label)).toEqual([
      "Featured Builds",
      "AI & Intelligent Systems",
      "Embedded Systems & IoT",
      "Research & Signal Processing",
      "Software & SaaS",
      "Collaborations & Events",
      "Games & Creative Experiments",
      "Learning Archive",
    ]);
  });

  it("prioritizes the exact 8 requested featured projects", () => {
    expect(featuredProjects.map((p) => p.repo)).toEqual([
      "Agent_Tester",
      "FlowRoute",
      "skin-care",
      "dsp_project",
      "bio_ele",
      "Fitness",
      "silent-lip-reader",
      "cattle-health",
    ]);
  });

  it("includes every audited repository without omissions", () => {
    const catalogRepos = new Set(projects.map((p) => p.repo).filter(Boolean));
    for (const r of REQUIRED_AUDIT_REPOS) {
      expect(catalogRepos, `Missing audited repo: ${r}`).toContain(r);
    }
  });

  it("enforces attribution, accuracy, empty-repo, and live-URL safeguards", () => {
    const byRepo = new Map(projects.filter((p) => p.repo).map((p) => [p.repo!, p]));

    expect(byRepo.get("FitCare")?.status).toBe("FORK");
    expect(byRepo.get("FitCare")?.attribution?.label).toContain("Kesicode/FitCare");

    expect(byRepo.get("Reminder")?.status).toBe("NEEDS REVIEW");
    expect(byRepo.get("Reminder")?.attribution?.detail).toContain("MedTimer");

    expect(byRepo.get("track")?.status).toBe("NEEDS REVIEW");
    expect(byRepo.get("track")?.attribution?.detail).toContain("RuView");

    expect(byRepo.get("Pushup_Game")?.name).toContain("Rise of the Repborn");

    expect(byRepo.get("silent-lip-reader")?.attribution?.detail).toContain("tejas2106/LipReader");

    expect(byRepo.get("skin-care")?.name).toBe("DermaAI");
    expect(byRepo.get("skin-care")?.attribution?.detail).toContain("preliminary dermoscopic-image classifier");
    expect(byRepo.get("skin-care")?.attribution?.detail).toContain("NOT");

    for (const pe of ["FUTURE_PE_01", "FUTURE_PE_02", "FUTURE_PE_03"]) {
      expect(byRepo.get(pe)?.category).toBe("collaborations-events");
      expect(byRepo.get(pe)?.attribution?.kind).toBe("internship");
    }

    for (const ev of ["Electra", "Quiz", "register_web"]) {
      expect(byRepo.get(ev)?.category).toBe("collaborations-events");
    }
    expect(byRepo.get("Quiz")?.status).toBe("NEEDS REVIEW");

    // Empty repos hidden by default
    expect(byRepo.get("codexxx")?.isEmptyRepo).toBe(true);
    expect(byRepo.get("morse-api")?.isEmptyRepo).toBe(true);
    expect(visibleProjects.some((p) => p.repo === "codexxx" || p.repo === "morse-api")).toBe(false);

    // Every LIVE status & demoUrl strictly verified
    for (const p of projects) {
      if (p.demoUrl) {
        expect(VERIFIED_DEMO_URLS, `${p.slug} demoUrl`).toContain(p.demoUrl);
      }
      if (p.status === "LIVE") {
        expect(p.demoUrl, `${p.slug} LIVE requires verified demoUrl`).toBeTruthy();
      }
    }
  });

  it("every accessible public GitHub repo exists in the verified adwGlitch snapshot", () => {
    for (const p of projects) {
      if (p.repo && p.repoAccessible) expect(repoNames, p.slug).toContain(p.repo);
    }
  });

  it("every project has overview, problem, architecture, stack, contribution, status, and placeholders", () => {
    for (const p of projects) {
      expect(p.overview.length, `${p.slug} overview`).toBeGreaterThan(30);
      expect(p.problem.length, `${p.slug} problem`).toBeGreaterThan(15);
      expect(p.architecture.length, `${p.slug} architecture`).toBeGreaterThan(0);
      expect(p.stack.length, `${p.slug} stack`).toBeGreaterThan(0);
      expect(p.contribution.length, `${p.slug} contribution`).toBeGreaterThan(15);
      expect(p.statusSummary.length, `${p.slug} statusSummary`).toBeGreaterThan(10);
      expect(p.repoPlaceholder.length, `${p.slug} repoPlaceholder`).toBeGreaterThan(10);
      expect(p.screenshotsPlaceholder.length, `${p.slug} screenshotsPlaceholder`).toBeGreaterThan(10);
    }
  });

  it("every screenshot file referenced (if any) exists and has alt text", () => {
    for (const p of projects) {
      for (const s of p.screenshots ?? []) {
        expect(existsSync(resolve(process.cwd(), "public", s.src.replace(/^\//, ""))), `${p.slug}: ${s.src}`).toBe(true);
        expect(s.alt.length, `${p.slug}: ${s.src} alt`).toBeGreaterThan(15);
      }
    }
  });
});

describe("skills and stack integrity", () => {
  it("contains the four required skill categories", () => {
    expect(skillGroups.map((g) => g.group)).toEqual([
      "Embedded Systems",
      "AI / ML",
      "Software",
      "Engineering",
    ]);
  });

  it("skill evidence slugs all exist", () => {
    for (const g of skillGroups) {
      for (const s of g.skills) {
        for (const e of s.evidence) {
          expect(allSlugs, `${s.name} -> ${e}`).toContain(e);
        }
      }
    }
  });

  it("stack leaves only reference existing projects", () => {
    for (const b of stackTree) {
      for (const l of b.leaves) {
        for (const s of l.projects) {
          expect(allSlugs, `${l.name} -> ${s}`).toContain(s);
        }
      }
    }
  });
});

describe("profile and privacy safeguards", () => {
  it("uses Adwaith Krishna S identity and @adwGlitch GitHub", () => {
    expect(profile.name).toBe("Adwaith Krishna S");
    expect(profile.github.user).toBe("adwGlitch");
    expect(profile.github.url).toBe("https://github.com/adwGlitch");
  });

  it("does not expose unverified personal phone numbers or fabricated PDFs", () => {
    expect(JSON.stringify(profile)).not.toMatch(/\+?\d[\d\s-]{9,}/);
    expect(JSON.stringify(resume)).not.toMatch(/\+?\d[\d\s-]{9,}/);
    if (resume.pdfPath) {
      expect(existsSync(resolve(process.cwd(), "public", resume.pdfPath.replace(/^\//, "")))).toBe(true);
    }
  });
});
