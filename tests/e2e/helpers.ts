import { expect, type Page } from "@playwright/test";

/** Resume an already-powered-on desktop session (unless opts.boot is true) and collect errors. */
export async function visit(page: Page, path = "/", opts: { boot?: boolean } = {}) {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  if (!opts.boot) await page.addInitScript(() => sessionStorage.setItem("adwaithos:power", "running"));
  await page.goto(path);
  if (!opts.boot) await expect(page.locator("[data-win-id]").first()).toBeVisible();
  return errors;
}

export const win = (page: Page, id: string) => page.locator(`[data-win-id='${id}']`);

/** Wait for a window's 140 ms open animation to finish. */
export async function settled(page: Page, id: string) {
  await expect(win(page, id)).toBeVisible();
  await expect(win(page, id)).not.toHaveAttribute("data-anim", "open");
}

export const desktopIcon = (page: Page, label: string) =>
  page.locator("nav[aria-label='Desktop applications']").getByRole("link", { name: label, exact: true });

/** Open an app from its desktop icon (tap on phone viewports, double-click on desktop). */
export async function openApp(page: Page, label: string, id: string) {
  const vp = page.viewportSize();
  const icon = desktopIcon(page, label);
  if (vp && vp.width <= 767) {
    await icon.click();
  } else {
    await icon.dblclick();
  }
  await expect(win(page, id)).toBeVisible();
}

/** Open an app from Start → Programs → name. */
export async function openFromStart(page: Page, name: string, id: string) {
  await page.getByRole("button", { name: "Start" }).click();
  const menu = page.getByRole("menu", { name: "Start menu" });
  await menu.getByRole("menuitem", { name: "Programs" }).click();
  await page.getByRole("menu", { name: "Programs" }).getByRole("menuitem", { name, exact: true }).click();
  await expect(win(page, id)).toBeVisible();
}

/** Minimize everything so the desktop icons / mobile app launcher are reachable. */
export async function showDesktop(page: Page) {
  const show = page.getByRole("button", { name: "Show desktop", exact: true });
  if (await show.isVisible()) {
    await show.click();
  } else {
    for (const w of await page.locator("[data-win-id]").all()) {
      const home = w.getByRole("button", { name: /^(Home|Minimize)/ });
      if (await home.isVisible()) await home.click();
    }
  }
}

export async function closeAll(page: Page) {
  for (const w of await page.locator("[data-win-id]").all()) {
    await w.getByRole("button", { name: /^Close/ }).click();
  }
  await expect(page.locator("[data-win-id]")).toHaveCount(0);
}

export async function dragBy(page: Page, from: { x: number; y: number }, dx: number, dy: number) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + dx, from.y + dy, { steps: 10 });
  await page.mouse.up();
}
