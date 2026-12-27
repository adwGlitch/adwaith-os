#!/usr/bin/env node
/**
 * WCAG 2.x contrast check for the ADWAITH.OS palette.
 *   node scripts/check-contrast.mjs        # exits 1 if any pair is below threshold
 */
const hex = (h) => {
  const n = parseInt(h.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const lin = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = (h) => {
  const [r, g, b] = hex(h).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const C = {
  face: "#c0c0c0",
  paper: "#faf9f5",
  paper2: "#eeece4",
  ink: "#141720",
  ink2: "#3b4152",
  link: "#0c369c",
  navy: "#0e2554",
  navy2: "#1d467e",
  green: "#1e5c45",
  white: "#ffffff",
  term: "#0b1420",
  boot: "#0c1624",
  desk: "#1b2838",
  deskBright: "#2d485b",
};

const PAIRS = [
  ["body text on paper", C.ink, C.paper, 4.5],
  ["secondary text on paper", C.ink2, C.paper, 4.5],
  ["secondary text on tag/panel paper-2", C.ink2, C.paper2, 4.5],
  ["secondary text on window face", C.ink2, C.face, 4.5],
  ["text on window face / buttons / tabs / status bar", C.ink, C.face, 4.5],
  ["links on paper", C.link, C.paper, 4.5],
  ["headings (navy) on paper", C.navy, C.paper, 4.5],
  ["muted green accent text on paper", C.green, C.paper, 4.5],
  ["active title text on gradient start (navy)", C.white, "#0e2554", 4.5],
  ["active title text on gradient middle", C.white, "#1d467e", 4.5],
  ["active title text on gradient end (muted green)", C.white, "#245c4b", 4.5],
  ["inactive title text on gradient start", "#e9e9ee", "#484f5d", 4.5],
  ["inactive title text on gradient end", "#e9e9ee", "#5c6372", 4.5],
  ["desktop icon labels on muted blue-grey wallpaper", C.white, C.desk, 4.5],
  ["desktop icon labels on lighter slate sky", C.white, C.deskBright, 4.5],
  ["hero icon label (gold) on wallpaper", "#f7dc88", C.deskBright, 4.5],
  ["primary button text", C.ink, "#b8c4f0", 4.5],
  ["pill IN DEVELOPMENT / LIVE", "#144d37", "#d7ece3", 4.5],
  ["pill PROTOTYPE / DEMO", "#0e3278", "#dce6f7", 4.5],
  ["pill LOCAL ONLY", "#3b4152", "#e5e7ec", 4.5],
  ["pill HARDWARE", "#6b3d00", "#fae6c4", 4.5],
  ["pill CONCEPT / EXPERIMENTAL", "#44318a", "#e6e0f7", 4.5],
  ["pill FORK", "#1c4c57", "#d7eef2", 4.5],
  ["pill NEEDS REVIEW", "#7a271a", "#fce4e0", 4.5],
  ["pill ARCHIVED", "#525663", "#ececef", 4.5],
  ["pill attribution banner", "#4b3500", "#fff1c9", 4.5],
  ["thumbnail badge navy", "#ffffff", "#0e2554", 4.5],
  ["thumbnail badge green", "#ffffff", "#144d37", 4.5],
  ["thumbnail badge teal", "#ffffff", "#1b4d5c", 4.5],
  ["thumbnail badge amber", "#ffffff", "#6b3d00", 4.5],
  ["thumbnail badge purple", "#ffffff", "#44318a", 4.5],
  ["thumbnail badge slate", "#ffffff", "#3b4152", 4.5],
  ["pill tag", C.ink2, C.paper2, 4.5],
  ["terminal output", "#dce7f7", C.term, 4.5],
  ["terminal dim", "#8aa4c4", C.term, 4.5],
  ["terminal error", "#ff9b93", C.term, 4.5],
  ["terminal accent", "#f7dc88", C.term, 4.5],
  ["terminal ok / prompt", "#7dd3a6", C.term, 4.5],
  ["terminal links", "#9cc2ff", C.term, 4.5],
  ["boot text", "#7dd3a6", C.boot, 4.5],
  ["boot hint", "#96b3d1", C.boot, 4.5],
  ["power-off heading & logo", "#eef2f8", "#080a0f", 4.5],
  ["power-off green accent", "#4ade80", "#080a0f", 4.5],
  ["power-off subtitle", "#b6c2d4", "#080a0f", 4.5],
  ["power-off system id", "#9aa6b8", "#080a0f", 4.5],
  ["power-off footer", "#8f9bb0", "#080a0f", 4.5],
  ["power-off sound pill text", "#dce6f5", "#141a24", 4.5],
  ["power-off sound pill on", "#7dd3a6", "#141a24", 4.5],
  ["welcome splash heading", "#f7dc88", "#182a42", 4.5],
  ["welcome splash subtitle", "#9cb5cf", "#182a42", 4.5],
  ["monogram gold on navy", "#f7dc88", C.navy, 4.5],
  ["start banner text on gradient", C.white, "#1d467e", 4.5],
  ["STACK branch: Embedded & IoT", "#1e5c45", C.paper, 4.5],
  ["STACK branch: AI & Vision", "#1d467e", C.paper, 4.5],
  ["STACK branch: Software & Web", "#544296", C.paper, 4.5],
  ["STACK branch: ECE & Engineering", "#8a4d00", C.paper, 4.5],
  ["focus ring (navy) on window face (needs 3:1)", C.navy, C.face, 3],
  ["focus ring (gold) on desktop (needs 3:1)", "#f7dc88", C.desk, 3],
  ["focus ring (gold) on navy title bar (needs 3:1)", "#f7dc88", C.navy2, 3],
];

let failed = 0;
for (const [label, fg, bg, min] of PAIRS) {
  const r = ratio(fg, bg);
  const ok = r >= min;
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${r.toFixed(2).padStart(5)}:1 (min ${min})  ${label}  [${fg} on ${bg}]`);
}
console.log(failed ? `\n${failed} pair(s) below threshold` : "\nAll palette pairs meet their WCAG thresholds");
process.exit(failed ? 1 : 0);
