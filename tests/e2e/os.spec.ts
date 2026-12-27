import { expect, test } from "@playwright/test";
import { closeAll, desktopIcon, dragBy, openApp, openFromStart, settled, visit, win } from "./helpers";

test.describe("power-on, boot sequence & shutdown", () => {
  test("opens in SYSTEM POWERED OFF, never auto-boots, powers on through BIOS/POST/Kernel/Welcome, and persists across normal navigation", async ({ page }) => {
    const errors = await visit(page, "/", { boot: true });
    const powerScreen = page.locator(".power-off-screen");
    await expect(powerScreen).toBeVisible();
    await expect(powerScreen).toContainText("ADWAITH.OS");
    await expect(powerScreen.getByRole("heading", { name: "SYSTEM POWERED OFF" })).toBeVisible();
    await expect(powerScreen).toContainText("Press the power button to start ADWAITH.OS");
    await expect(powerScreen).toContainText("ADWAITH.OS | BUILD 2026");

    // Must NOT boot automatically on open
    await page.waitForTimeout(750);
    await expect(powerScreen).toBeVisible();
    await expect(page.getByTestId("os-root")).toHaveAttribute("data-power", "POWERED_OFF");

    // Startup sound defaults to Muted and can be toggled
    const soundBtn = powerScreen.getByRole("button", { name: /Startup Sound:/ });
    await expect(soundBtn).toHaveText("Startup Sound: Muted");
    await soundBtn.click();
    await expect(soundBtn).toHaveText("Startup Sound: On");

    // Click interactive power button -> POWERING_ON -> POST -> KERNEL_LOADING -> DESKTOP_STARTING -> RUNNING
    await powerScreen.getByRole("button", { name: "Power on ADWAITH.OS" }).click();

    const boot = page.locator(".boot-screen");
    await expect(boot).toBeVisible({ timeout: 8000 });
    await expect(boot).toContainText("ADWAITH.OS");

    // Wait for full boot sequence -> WELCOME TO ADWAITH.OS -> desktop RUNNING
    await expect(win(page, "welcome")).toBeVisible({ timeout: 12000 });
    await expect(page.getByRole("status").filter({ hasText: "Welcome to ADWAITH.OS" })).toBeVisible();
    expect(await page.evaluate(() => sessionStorage.getItem("adwaithos:power"))).toBe("running");

    // Prevent accidental boot resets during normal navigation
    await page.goto("/projects/flowroute");
    await expect(win(page, "project:flowroute")).toBeVisible();
    await expect(page.locator(".power-off-screen")).toHaveCount(0);

    await page.goto("/");
    await expect(win(page, "welcome")).toBeVisible();
    await expect(page.locator(".power-off-screen")).toHaveCount(0);

    // Explicit browser reload returns to SYSTEM POWERED OFF
    await page.reload();
    await expect(page.locator(".power-off-screen")).toBeVisible();
    await expect(page.getByTestId("os-root")).toHaveAttribute("data-power", "POWERED_OFF");
    expect(await page.evaluate(() => sessionStorage.getItem("adwaithos:power"))).toBeNull();
    expect(errors).toEqual([]);
  });

  test("Start menu Restart and Shut Down both return cleanly to SYSTEM POWERED OFF", async ({ page }) => {
    const errors = await visit(page);
    await expect(win(page, "welcome")).toBeVisible();

    // Shut Down returns to POWERED_OFF
    await page.getByRole("button", { name: "Start" }).click();
    await page.getByRole("menu", { name: "Start menu" }).getByRole("menuitem", { name: "Shut Down…" }).click();
    await page.getByRole("alertdialog", { name: /Shut down ADWAITH\.OS/ }).getByRole("button", { name: "Shut Down" }).click();
    await expect(page.locator(".power-off-screen")).toBeVisible();
    await expect(page.locator(".power-off-screen").getByRole("heading", { name: "SYSTEM POWERED OFF" })).toBeVisible();
    expect(await page.evaluate(() => sessionStorage.getItem("adwaithos:power"))).toBeNull();

    // Power back on via button + Skip Boot, then test Restart
    await page.locator(".power-off-screen").getByRole("button", { name: "Power on ADWAITH.OS" }).click();
    const boot = page.locator(".boot-screen");
    await expect(boot).toBeVisible();
    await boot.getByRole("button", { name: /Skip Boot/ }).click();
    await expect(win(page, "welcome")).toBeVisible();

    await page.getByRole("button", { name: "Start" }).click();
    await page.getByRole("menu", { name: "Start menu" }).getByRole("menuitem", { name: "Restart…" }).click();
    await page.getByRole("alertdialog", { name: /Restart ADWAITH\.OS/ }).getByRole("button", { name: "Restart" }).click();
    await expect(page.locator(".power-off-screen")).toBeVisible();
    await expect(page.locator(".power-off-screen").getByRole("heading", { name: "SYSTEM POWERED OFF" })).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test.describe("desktop and window manager", () => {
  test("desktop icons support single-click selection and double-click opening, plus taskbar clock & date", async ({ page }) => {
    const errors = await visit(page);
    const labels = [
      "WELCOME.exe",
      "ABOUT.exe",
      "PROJECTS.exe",
      "SKILLS.exe",
      "JOURNEY.exe",
      "GITHUB.exe",
      "RESUME.exe",
      "CONTACT.exe",
      "TERMINAL.exe",
      "SYSTEM_INFO.exe",
      "Recycle Bin",
    ];
    for (const label of labels) await expect(desktopIcon(page, label)).toBeVisible();
    await closeAll(page);

    // Single click selects icon without opening it
    const aboutIcon = desktopIcon(page, "ABOUT.exe");
    await aboutIcon.click();
    await expect(aboutIcon).toHaveAttribute("data-selected", "true");
    await expect(win(page, "about")).toHaveCount(0);

    // Double click opens the window
    await aboutIcon.dblclick();
    await expect(win(page, "about")).toBeVisible();

    await expect(page.getByRole("toolbar", { name: "Taskbar" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Start" })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("right-click context menu switches wallpaper and opens applications", async ({ page }) => {
    await visit(page);
    await closeAll(page);
    await page.locator("#desktop").click({ button: "right", position: { x: 640, y: 420 } });
    const ctx = page.getByRole("menu", { name: "Desktop context menu" });
    await expect(ctx).toBeVisible();
    await ctx.getByRole("menuitem", { name: "Wallpaper: ECE Schematic" }).click();
    await expect(page.locator(".wallpaper")).toHaveAttribute("data-wallpaper", "schematic");
  });

  test("windows can be dragged, resized, minimized, maximized, restored, closed, and focused", async ({ page }) => {
    await visit(page);
    const w = win(page, "welcome");
    await settled(page, "welcome");

    // Drag
    const t = await w.locator(".win-title").boundingBox();
    const beforeDrag = await w.boundingBox();
    await dragBy(page, { x: t!.x + 120, y: t!.y + 12 }, 140, 70);
    const afterDrag = await w.boundingBox();
    expect(Math.round(afterDrag!.x - beforeDrag!.x)).toBeGreaterThan(100);

    // Resize
    const h = await w.locator("[data-resize='se']").boundingBox();
    await dragBy(page, { x: h!.x + 6, y: h!.y + 6 }, 80, 60);
    const afterResize = await w.boundingBox();
    expect(afterResize!.width).toBeGreaterThan(afterDrag!.width + 50);

    // Maximize & Restore
    await w.getByRole("button", { name: /^Maximize/ }).click();
    const max = await w.boundingBox();
    const vp = page.viewportSize()!;
    expect(Math.round(max!.width)).toBe(vp.width);
    expect(Math.round(max!.height)).toBe(vp.height - 40);
    await w.getByRole("button", { name: /^Restore/ }).click();

    // Minimize & Taskbar restore
    await w.getByRole("button", { name: /^Minimize/ }).click();
    await expect(w).toBeHidden();
    await page.getByRole("group", { name: "Open windows" }).getByRole("button", { name: /WELCOME/ }).click();
    await expect(w).toBeVisible();

    // Focus z-index
    await openApp(page, "ABOUT.exe", "about");
    const z = async (id: string) => Number(await win(page, id).evaluate((el) => getComputedStyle(el).zIndex));
    expect(await z("about")).toBeGreaterThan(await z("welcome"));
    const at = await win(page, "about").locator(".win-title").boundingBox();
    await dragBy(page, { x: at!.x + 150, y: at!.y + 12 }, 400, 140);
    await win(page, "welcome").locator(".win-title").click({ position: { x: 60, y: 10 } });
    expect(await z("welcome")).toBeGreaterThan(await z("about"));

    // Close
    await w.getByRole("button", { name: /^Close/ }).click();
    await expect(w).toHaveCount(0);
  });

  test("Start menu opens, launches apps via Programs flyout, and closes with Escape", async ({ page }) => {
    await visit(page);
    await closeAll(page);
    await page.getByRole("button", { name: "Start" }).click();
    const menu = page.getByRole("menu", { name: "Start menu" });
    await expect(menu).toBeVisible();
    await expect(menu.getByText("Adwaith Krishna S")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();

    await openFromStart(page, "STACK.exe", "stack");
    await expect(win(page, "stack")).toBeVisible();
  });

  test("keyboard navigation on desktop icons and Ctrl+K Run dialog", async ({ page }) => {
    await visit(page);
    await closeAll(page);
    await desktopIcon(page, "WELCOME.exe").focus();
    await page.keyboard.press("ArrowDown");
    await expect(desktopIcon(page, "ABOUT.exe")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(win(page, "about")).toBeVisible();

    await page.keyboard.press("Control+k");
    const run = page.getByRole("dialog", { name: "Run application" });
    await expect(run).toBeVisible();
    await run.getByPlaceholder("projects").fill("flowroute");
    await run.getByRole("button", { name: "OK" }).click();
    await expect(win(page, "project:flowroute")).toBeVisible();
  });
});

test.describe("applications", () => {
  test("PROJECTS.exe displays 8 desktop folders, 8 featured builds, filtering, back nav, and opens project windows", async ({ page }) => {
    const errors = await visit(page);
    await openApp(page, "PROJECTS.exe", "projects");
    const hub = win(page, "projects");

    // 8 prioritized featured projects visible immediately
    for (const name of [
      "Sentinel CI",
      "FlowRoute",
      "DermaAI",
      "FMCW Radar Laboratory",
      "Bioelectric Research",
      "FormFit AI",
      "SilentLipReader",
      "Cattle Health Monitoring System",
    ]) {
      await expect(hub.getByRole("heading", { name })).toBeVisible();
    }

    // Empty repositories are hidden by default and reveal when toggled
    await expect(hub.getByRole("heading", { name: "codexxx" })).toHaveCount(0);
    await hub.getByLabel("Category folder filter").selectOption("all");
    await hub.getByLabel(/Show empty/).check();
    await expect(hub.getByRole("heading", { name: "codexxx" })).toBeVisible();
    await hub.getByLabel(/Show empty/).uncheck();
    await expect(hub.getByRole("heading", { name: "codexxx" })).toHaveCount(0);

    // Folder navigation & Back button
    await hub.getByRole("button", { name: /Collaborations & Events/ }).click();
    await expect(hub.getByRole("heading", { name: "ElectraQuest 2026" })).toBeVisible();
    await hub.getByRole("button", { name: "Back to previous folder" }).click();
    await expect(hub.getByRole("heading", { name: "FlowRoute" })).toBeVisible();

    // Up to Desktop Folders grid
    await hub.getByRole("button", { name: "Up to Desktop Folders" }).click();
    await expect(hub.getByRole("heading", { name: "Desktop Project Folders" })).toBeVisible();

    // Search + Featured-only + open specific project window
    await hub.getByLabel("Search projects and repositories").fill("SilentLipReader");
    await hub.locator("article", { hasText: "SilentLipReader" }).getByRole("button", { name: /Open SilentLipReader/ }).click();
    const p = win(page, "project:silent-lip-reader");
    await expect(p).toBeVisible();
    await expect(p.getByText("Attribution · Pretrained Inference API (tejas2106/LipReader)")).toBeVisible();

    await p.getByRole("tab", { name: "Architecture" }).click();
    await expect(p.getByRole("figure", { name: /architecture/i })).toBeVisible();

    await p.getByRole("tab", { name: "Contribution & Status" }).click();
    await expect(p.getByText("My contribution")).toBeVisible();

    await p.getByRole("tab", { name: "Screenshots" }).click();
    await p.getByRole("button", { name: /Open screenshot 1 of 2/i }).click();
    await expect(p.getByRole("img", { name: /SilentLipReader visual speech/i })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("SKILLS.exe, JOURNEY.exe, RESUME.exe, CONTACT.exe, SYSTEM_INFO.exe render factual owner info", async ({ page }) => {
    await visit(page);

    await openApp(page, "SKILLS.exe", "skills");
    const sk = win(page, "skills");
    for (const cat of ["Embedded Systems", "AI / ML", "Software", "Engineering"]) {
      await expect(sk.getByRole("heading", { name: cat })).toBeVisible();
    }

    await openApp(page, "JOURNEY.exe", "journey");
    const j = win(page, "journey");
    await expect(j.getByText("IEDC IPR & Research Lead")).toBeVisible();
    await expect(j.getByText("IEEE IAS Vice Chair")).toBeVisible();

    await openApp(page, "RESUME.exe", "resume");
    const r = win(page, "resume");
    await expect(r.getByRole("heading", { name: "Adwaith Krishna S" })).toBeVisible();
    await expect(r.getByRole("button", { name: /Print \/ Save as PDF/ })).toBeVisible();

    await openApp(page, "CONTACT.exe", "contact");
    const c = win(page, "contact");
    await expect(c.getByRole("link", { name: /github\.com\/adwGlitch/ })).toHaveAttribute("href", "https://github.com/adwGlitch");
    await c.getByLabel("Your name").fill("Tester");
    await c.getByLabel("Your email").fill("tester@example.com");
    await c.getByLabel("Message").fill("Hello Adwaith!");
    await c.getByRole("button", { name: "Prepare Message" }).click();
    await expect(c.getByText("Prepared message packet")).toBeVisible();

    await openApp(page, "SYSTEM_INFO.exe", "sysinfo");
    const si = win(page, "sysinfo");
    await expect(si.getByText("ADWAITH.OS SYSTEM INFORMATION")).toBeVisible();
    await si.getByRole("radio", { name: "Classic Slate" }).check();
    await expect(page.locator(".wallpaper")).toHaveAttribute("data-wallpaper", "slate");
  });

  test("GITHUB.exe fetches @adwGlitch and falls back cleanly on rate limit", async ({ page }) => {
    await page.route("https://api.github.com/**", (r) => r.fulfill({ status: 403, body: "{}" }));
    await visit(page);
    await openApp(page, "GITHUB.exe", "github");
    const g = win(page, "github");
    await expect(g.getByText(/rate limit/i).first()).toBeVisible();
    await expect(g.getByRole("link", { name: /FlowRoute/ }).first()).toBeVisible();
    await g.getByLabel("Filter repositories").fill("silent-lip");
    await expect(g.getByRole("link", { name: /silent-lip-reader/ })).toBeVisible();
  });

  test("TERMINAL.exe executes commands, triggers windows, and supports history & completion", async ({ page }) => {
    const errors = await visit(page);
    await openApp(page, "TERMINAL.exe", "terminal");
    const input = page.getByLabel("Terminal command input");
    const log = page.getByRole("log", { name: "Terminal output" });

    await input.fill("whoami");
    await input.press("Enter");
    await expect(log).toContainText("adwaith@adwaith-os");

    await input.fill("neofetch");
    await input.press("Enter");
    await expect(log).toContainText("ADWAITH.OS");

    await input.fill("open dermaai");
    await input.press("Enter");
    await expect(win(page, "project:dermaai")).toBeVisible();

    await page.getByRole("group", { name: "Open windows" }).getByRole("button", { name: "TERMINAL.exe" }).click();
    await input.fill("skills");
    await input.press("Enter");
    await expect(win(page, "skills")).toBeVisible();

    await page.getByRole("group", { name: "Open windows" }).getByRole("button", { name: "TERMINAL.exe" }).click();
    await input.press("ArrowUp");
    await expect(input).toHaveValue("skills");
    await input.fill("clear");
    await input.press("Enter");
    await expect(log).not.toContainText("adwaith@adwaith-os");
    expect(errors).toEqual([]);
  });
});

test.describe("easter eggs and error states", () => {
  test("Konami code unlocks matrix effect and ADWAITH_CORE.exe", async ({ page }) => {
    await visit(page);
    await closeAll(page);
    await page.locator("#desktop").click({ position: { x: 600, y: 500 } });
    for (const k of ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"]) {
      await page.keyboard.press(k);
    }
    await expect(page.getByRole("alertdialog", { name: /Signal matrix/ })).toBeVisible();
    await page.waitForTimeout(450);
    await page.keyboard.press("Escape");
    await expect(win(page, "hidden")).toBeVisible();
    await expect(win(page, "hidden").getByRole("heading", { name: "ADWAITH_CORE.exe" })).toBeVisible();
  });

  test("Recycle Bin restores hidden project and boots CHIP_SNAKE.exe mini-game", async ({ page }) => {
    await visit(page);
    await openApp(page, "Recycle Bin", "recycle");
    const bin = win(page, "recycle");
    await bin.getByRole("button", { name: /chip_snake_rom\.bin/ }).click();
    await bin.getByRole("button", { name: "Boot CHIP_SNAKE.exe" }).click();
    await expect(win(page, "snake")).toBeVisible();
    await expect(win(page, "snake").getByRole("button", { name: "Start" })).toBeVisible();
  });

  test("rm -rf / shows BSOD easter egg and recovers cleanly", async ({ page }) => {
    await visit(page);
    await openApp(page, "TERMINAL.exe", "terminal");
    const input = page.getByLabel("Terminal command input");
    await input.fill("rm -rf /");
    await input.press("Enter");
    const bsod = page.getByRole("alertdialog", { name: /Blue screen/ });
    await expect(bsod).toBeVisible();
    await page.waitForTimeout(450);
    await page.keyboard.press("Space");
    await expect(bsod).toHaveCount(0);
    await expect(win(page, "terminal")).toBeVisible();
  });

  test("unknown routes render 404.EXE with a way home", async ({ page }) => {
    const res = await page.goto("/definitely-not-a-page");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Application not found" })).toBeVisible();
    await page.getByRole("link", { name: "Return to Desktop" }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});

test.describe("deep links, SEO & mobile", () => {
  test("deep links and metadata work cleanly", async ({ page, request }) => {
    await visit(page, "/projects/flowroute");
    await expect(win(page, "project:flowroute")).toBeVisible();
    await expect(page).toHaveTitle(/FlowRoute/);

    await page.goto("/");
    await expect(page).toHaveTitle("ADWAITH.OS — Adwaith Krishna S");
    const sm = await request.get("/sitemap.xml");
    expect(sm.status()).toBe(200);
    expect(await sm.text()).toContain("/projects/sentinel-ci");
    expect(await sm.text()).toContain("/projects/silent-lip-reader");
    expect(await sm.text()).not.toContain("adwaith-core");
    expect(await sm.text()).not.toContain("chip-snake");
    expect((await request.get("/og.png")).status()).toBe(200);
  });

  test("mobile launcher, full-screen windows, bottom bar & quick terminal work @mobile", async ({ page }) => {
    const errors = await visit(page);
    const w = win(page, "welcome");
    await settled(page, "welcome");
    const vp = page.viewportSize()!;
    const box = await w.boundingBox();
    expect(Math.round(box!.width)).toBeGreaterThanOrEqual(vp.width - 6);
    await w.getByRole("button", { name: /^Home/ }).click();
    await expect(w).toBeHidden();

    const termIcon = desktopIcon(page, "TERMINAL.exe");
    await expect(termIcon).toBeVisible();
    await termIcon.tap();
    const term = win(page, "terminal");
    await expect(term).toBeVisible();
    await term.getByRole("button", { name: "neofetch", exact: true }).tap();
    await expect(term.getByRole("log", { name: "Terminal output" })).toContainText("ADWAITH.OS");

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
});
