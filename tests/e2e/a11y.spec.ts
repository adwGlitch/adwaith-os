import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { desktopIcon, openApp, openFromStart, visit, win } from "./helpers";

async function serious(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"])
    .analyze();
  const fmt = (kind: string) => (v: (typeof results.violations)[number]) =>
    `${kind} ${v.id} (${v.impact}): ${v.help} — ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`;
  return [
    ...results.violations.map(fmt("violation")),
    ...results.incomplete.filter((v) => v.id !== "color-contrast").map(fmt("needs-review")),
  ];
}

test.describe("accessibility (WCAG 2.1 A/AA + best practices)", () => {
  test("desktop with WELCOME.exe", async ({ page }) => {
    await visit(page);
    await expect(win(page, "welcome")).toBeVisible();
    expect(await serious(page)).toEqual([]);
  });

  for (const [label, id] of [
    ["PROJECTS.exe", "projects"],
    ["ABOUT.exe", "about"],
    ["SKILLS.exe", "skills"],
    ["JOURNEY.exe", "journey"],
    ["GITHUB.exe", "github"],
    ["RESUME.exe", "resume"],
    ["CONTACT.exe", "contact"],
    ["TERMINAL.exe", "terminal"],
    ["SYSTEM_INFO.exe", "sysinfo"],
    ["Recycle Bin", "recycle"],
  ] as const) {
    test(`${id} window`, async ({ page }) => {
      await visit(page);
      await openApp(page, label, id);
      expect(await serious(page)).toEqual([]);
    });
  }

  for (const [label, id] of [
    ["STACK.exe", "stack"],
    ["HOW_I_BUILD.exe", "howibuild"],
  ] as const) {
    test(`${id} window (from Start)`, async ({ page }) => {
      await visit(page);
      await openFromStart(page, label, id);
      expect(await serious(page)).toEqual([]);
    });
  }

  test("project window (all tabs)", async ({ page }) => {
    await visit(page, "/projects/silent-lip-reader");
    const p = win(page, "project:silent-lip-reader");
    await expect(p).toBeVisible();
    for (const tab of ["Overview", "Architecture", "Contribution & Status", "Screenshots"]) {
      await p.getByRole("tab", { name: tab }).click();
      expect(await serious(page), tab).toEqual([]);
    }
  });

  test("hidden app and mini-game windows", async ({ page }) => {
    await visit(page, "/adwaith-core");
    await expect(win(page, "hidden")).toBeVisible();
    expect(await serious(page)).toEqual([]);

    await visit(page, "/chip-snake");
    await expect(win(page, "snake")).toBeVisible();
    expect(await serious(page)).toEqual([]);
  });

  test("powered-off screen, boot screen, Start menu, and 404 page", async ({ page }) => {
    await visit(page, "/", { boot: true });
    await expect(page.locator(".power-off-screen")).toBeVisible();
    expect(await serious(page)).toEqual([]);

    await page.getByRole("button", { name: "Power on ADWAITH.OS" }).click();
    await expect(page.locator(".boot-screen")).toBeVisible();
    expect(await serious(page)).toEqual([]);

    await visit(page);
    await page.getByRole("button", { name: "Start" }).click();
    await expect(page.getByRole("menu", { name: "Start menu" })).toBeVisible();
    expect(await serious(page)).toEqual([]);

    await page.goto("/nope");
    expect(await serious(page)).toEqual([]);
  });

  test("keyboard focus is visible on desktop icons", async ({ page }) => {
    await visit(page);
    await desktopIcon(page, "PROJECTS.exe").focus();
    const outline = await desktopIcon(page, "PROJECTS.exe").evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(outline).not.toBe("none");
  });
});
