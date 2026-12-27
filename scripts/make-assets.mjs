#!/usr/bin/env node
/**
 * Generates ADWAITH.OS static brand assets:
 *   node scripts/make-assets.mjs icons     -> src/app/icon.svg, src/app/apple-icon.png, src/app/favicon.ico
 *   node scripts/make-assets.mjs og        -> public/og.png (1200x630 social card)
 *   node scripts/make-assets.mjs all
 */
import { writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { ICONS, PALETTE } from "../src/components/os/icon-data.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const what = process.argv[2] ?? "all";

const svgIcon = (name, size, extra = "") =>
  `<svg viewBox="0 0 16 16" width="${size}" height="${size}" shape-rendering="crispEdges" ${extra}>${ICONS[name]
    .map(([x, y, w, h, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${PALETTE[c]}"/>`)
    .join("")}</svg>`;

const browser = await chromium.launch({ channel: "chrome" });

if (what === "icons" || what === "all") {
  const rects = ICONS.computer
    .map(([x, y, w, h, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${PALETTE[c]}"/>`)
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect width="16" height="16" fill="#1b2838"/>${rects}</svg>\n`;
  await writeFile(resolve(ROOT, "src/app/icon.svg"), svg);

  const p = await browser.newPage({ viewport: { width: 180, height: 180 } });
  await p.setContent(
    `<body style="margin:0;background:#1b2838;display:grid;place-items:center;height:180px">${svgIcon("computer", 144, 'style="image-rendering:pixelated"')}</body>`,
  );
  await p.screenshot({ path: resolve(ROOT, "src/app/apple-icon.png") });
  await p.close();

  const frames = [];
  for (const s of [16, 32]) {
    const fp = await browser.newPage({ viewport: { width: s, height: s } });
    await fp.setContent(
      `<body style="margin:0;background:transparent"><svg viewBox="0 0 16 16" width="${s}" height="${s}" shape-rendering="crispEdges" style="display:block"><rect width="16" height="16" fill="#1b2838" fill-opacity="0.99"/>${rects}</svg></body>`,
    );
    frames.push({ s, png: await fp.screenshot({ type: "png", omitBackground: true }) });
    await fp.close();
  }
  const header = Buffer.alloc(6 + 16 * frames.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(frames.length, 4);
  let offset = header.length;
  frames.forEach((f, i) => {
    const o = 6 + i * 16;
    header.writeUInt8(f.s, o);
    header.writeUInt8(f.s, o + 1);
    header.writeUInt8(0, o + 2);
    header.writeUInt8(0, o + 3);
    header.writeUInt16LE(1, o + 4);
    header.writeUInt16LE(32, o + 6);
    header.writeUInt32LE(f.png.length, o + 8);
    header.writeUInt32LE(offset, o + 12);
    offset += f.png.length;
  });
  await writeFile(resolve(ROOT, "src/app/favicon.ico"), Buffer.concat([header, ...frames.map((f) => f.png)]));
  console.log("icons written (icon.svg, apple-icon.png, favicon.ico)");
}

if (what === "og" || what === "all") {
  const p = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const tags = ["Embedded & IoT", "AI / ML", "Robotics", "ECE & Signal Processing"];
  const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;600&family=Pixelify+Sans:wght@400..700&display=swap" rel="stylesheet">
<style>
  *{box-sizing:border-box}
  body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:#1b2838;font-family:'IBM Plex Sans',sans-serif;color:#141720}
  .grid{position:absolute;inset:0;background-image:linear-gradient(rgba(160,195,220,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(160,195,220,.08) 1px,transparent 1px);background-size:40px 40px}
  .glow{position:absolute;inset:0;background:radial-gradient(760px 460px at 82% 70%,rgba(30,92,69,.35),transparent 60%),radial-gradient(600px 400px at 12% 8%,rgba(14,37,84,.72),transparent 65%)}
  .win{position:absolute;left:84px;top:68px;width:820px;background:#c0c0c0;padding:4px;box-shadow:inset -1px -1px #000,inset 1px 1px #dfdfdf,inset -2px -2px #808080,inset 2px 2px #fff,12px 14px 0 rgba(0,0,0,.35)}
  .tb{height:40px;display:flex;align-items:center;gap:12px;padding:0 10px;background:linear-gradient(90deg,#0e2554,#1d467e 58%,#245c4b);color:#fff;font:600 22px 'Pixelify Sans'}
  .ctl{margin-left:auto;display:flex;gap:4px}.ctl i{display:block;width:30px;height:26px;background:#c0c0c0;box-shadow:inset -1px -1px #000,inset 1px 1px #fff,inset -2px -2px #808080}
  .body{margin-top:4px;background:#faf9f5;padding:36px 42px 34px;box-shadow:inset 1px 1px #808080,inset -1px -1px #fff,inset 2px 2px #000}
  h1{margin:0;font:600 72px/1.05 'Pixelify Sans';color:#0e2554;letter-spacing:.01em}
  .role{margin:14px 0 0;font:500 28px 'Pixelify Sans';color:#1e5c45}
  .tags{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}.tags span{font:500 20px 'JetBrains Mono';padding:6px 14px;background:#eeece4;border:2px solid #ccc9bc;color:#3b4152}
  .foot{margin-top:24px;font:400 22px 'IBM Plex Sans';color:#3b4152}
  .task{position:absolute;left:0;right:0;bottom:0;height:62px;background:#c0c0c0;box-shadow:inset 0 2px #fff;display:flex;align-items:center;padding:0 10px;gap:14px}
  .start{display:flex;align-items:center;gap:10px;height:44px;padding:0 18px;font:700 24px 'Pixelify Sans';background:#c0c0c0;box-shadow:inset -1px -1px #000,inset 1px 1px #fff,inset -2px -2px #808080}
  .tb2{height:44px;display:flex;align-items:center;gap:10px;padding:0 18px;width:270px;font:600 22px 'Pixelify Sans';background:repeating-conic-gradient(#c0c0c0 0 25%,#f4f4f4 0 50%) 0 0/2px 2px;box-shadow:inset 1px 1px #000,inset -1px -1px #fff}
  .icons{position:absolute;right:68px;top:84px;display:grid;gap:24px;justify-items:center}
  .icons div{display:grid;justify-items:center;gap:8px;color:#fff;font:500 20px 'Pixelify Sans';text-shadow:2px 2px 0 #000}
  .brand{position:absolute;right:56px;bottom:92px;font:600 32px 'Pixelify Sans';letter-spacing:.12em;color:#e6eef7}.brand b{color:#7dd3a6;font-weight:600}
</style></head><body>
<div class="grid"></div><div class="glow"></div>
<div class="icons">
  <div>${svgIcon("welcome", 80)}WELCOME.exe</div>
  <div>${svgIcon("folder", 80)}PROJECTS.exe</div>
  <div>${svgIcon("terminal", 80)}TERMINAL.exe</div>
</div>
<div class="win">
  <div class="tb">${svgIcon("welcome", 28)}<span>WELCOME.exe</span><div class="ctl"><i></i><i></i><i></i></div></div>
  <div class="body">
    <h1>Adwaith Krishna S</h1>
    <p class="role">ECE Student · AI, Embedded Systems &amp; Hardware</p>
    <div class="tags">${tags.map((t) => `<span>${t}</span>`).join("")}</div>
    <p class="foot">ADWAITH.OS — College of Engineering Kidangoor · Interactive Desktop</p>
  </div>
</div>
<div class="brand">ADWAITH<b>.OS</b></div>
<div class="task"><div class="start">${svgIcon("chip", 30)}Start</div><div class="tb2">${svgIcon("welcome", 24)}WELCOME.exe</div></div>
</body></html>`;
  await p.setContent(html, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  await mkdir(resolve(ROOT, "public"), { recursive: true });
  await p.screenshot({ path: resolve(ROOT, "public/og.png") });
  await p.close();
  console.log("og.png written");
}

await browser.close();
