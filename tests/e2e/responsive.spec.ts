import { expect, test } from "@playwright/test";
import snapshot from "../../src/data/github.snapshot.json";
import { desktopIcon, openApp, settled, showDesktop, visit, win } from "./helpers";

const VIEWPORTS = [
  { name: "375 (small phone)", w: 375, h: 667 },
  { name: "390 (phone)", w: 390, h: 844 },
  { name: "768 (tablet)", w: 768, h: 1024 },
  { name: "1024 (small laptop)", w: 1024, h: 768 },
  { name: "1440 (laptop)", w: 1440, h: 900 },
  { name: "1920 (desktop)", w: 1920, h: 1080 },
];

const overflowX = (page: import("@playwright/test").Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

for (const vp of VIEWPORTS) {
  test.describe(`viewport ${vp.name}`, () => {
    test.use({ viewport: { width: vp.w, height: vp.h } });

    test("no horizontal overflow and windows stay reachable inside viewport", async ({ page }) => {
      await page.route("https://api.github.com/users/adwGlitch/repos*", (r) =>
        r.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(
            snapshot.repos.map((repo) => ({
              name: repo.name,
              description: repo.description,
              language: repo.language,
              fork: repo.fork,
              archived: repo.archived,
              stargazers_count: repo.stars,
              forks_count: repo.forks ?? 0,
              created_at: repo.createdAt,
              pushed_at: repo.pushedAt,
              html_url: repo.url,
              homepage: repo.homepage,
              topics: repo.topics,
            })),
          ),
        }),
      );
      await page.route("https://api.github.com/users/adwGlitch/events/*", (r) =>
        r.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
      );
      const errors = await visit(page);
      await settled(page, "welcome");
      expect(await overflowX(page)).toBeLessThanOrEqual(0);

      for (const [label, id] of [
        ["PROJECTS.exe", "projects"],
        ["TERMINAL.exe", "terminal"],
        ["SKILLS.exe", "skills"],
        ["GITHUB.exe", "github"],
      ] as const) {
        await showDesktop(page);
        await openApp(page, label, id);
        await settled(page, id);
        const box = await win(page, id).boundingBox();
        expect(box, `${id} has a box`).not.toBeNull();
        expect(box!.x + box!.width).toBeGreaterThan(80);
        expect(box!.x).toBeLessThan(vp.w - 80);
        expect(box!.y).toBeGreaterThanOrEqual(-1);
        expect(box!.y).toBeLessThan(vp.h - 40);
        expect(await overflowX(page), `${id} overflow`).toBeLessThanOrEqual(0);
      }
      expect(errors).toEqual([]);
    });

    test("project window and taskbar render cleanly", async ({ page }) => {
      await visit(page, "/projects/silent-lip-reader");
      const p = win(page, "project:silent-lip-reader");
      await settled(page, "project:silent-lip-reader");
      await expect(p.getByRole("heading", { name: "SilentLipReader", level: 1 })).toBeVisible();
      await p.getByRole("tab", { name: "Architecture" }).click();
      await expect(p.getByRole("figure", { name: /architecture/i })).toBeVisible();
      expect(await overflowX(page)).toBeLessThanOrEqual(0);
      const bar = page.getByRole("toolbar", { name: "Taskbar" });
      await expect(bar).toBeVisible();
      const bb = await bar.boundingBox();
      expect(Math.round(bb!.y + bb!.height)).toBe(vp.h);
    });

    test("desktop icons remain reachable", async ({ page }) => {
      await visit(page);
      await settled(page, "welcome");
      await showDesktop(page);
      await expect(desktopIcon(page, "WELCOME.exe")).toBeVisible();
      await expect(desktopIcon(page, "ABOUT.exe")).toBeVisible();
      const box = await desktopIcon(page, "TERMINAL.exe").boundingBox();
      expect(box!.x + box!.width).toBeLessThanOrEqual(vp.w);
      expect(box!.y + box!.height).toBeLessThanOrEqual(vp.h);
    });
  });
}
