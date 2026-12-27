"use client";

import { useEffect, useState } from "react";
import { PREF_KEYS, usePref } from "@/lib/prefs";
import { useSettings } from "@/lib/settings/store";
import {
  BUILTIN_WALLPAPERS,
  CUSTOM_PREFIX,
  getCustomWallpaper,
  isCustomWallpaperId,
  listCustomWallpapers,
  subscribeWallpapers,
} from "@/lib/settings/wallpapers";
import type { WallpaperFitMode } from "@/lib/settings/types";

/**
 * Custom original ADWAITH.OS wallpapers built with deterministic integer SVG geometry
 * so SSR and client hydration never diverge.
 * Palette follows a muted blue-grey + deep navy + muted green aesthetic.
 */
export type WallpaperId = "silicon" | "slate" | "schematic" | "horizon";

export const WALLPAPERS: Array<{ id: WallpaperId; label: string }> = [
  { id: "silicon", label: "Silicon & Dusk" },
  { id: "slate", label: "Classic Slate" },
  { id: "schematic", label: "ECE Schematic" },
  { id: "horizon", label: "Pine Horizon" },
];

const W = 1600;
const H = 900;
const CELL = 16;

const tri = (x: number, p: number, amp: number, s = 0) => {
  const t = (((x + s) % p) + p) % p;
  const half = p / 2;
  return Math.floor(((t < half ? t : p - t) * amp) / half);
};

function ridgeTop(x: number, base: number, a: number, b: number, c: number, s: number): number {
  const xq = Math.floor(x / CELL) * CELL;
  const h = tri(xq, 640, a, s) + tri(xq, 288, b, s * 3) + tri(xq, 112, c, s * 5);
  return Math.round((base - h) / CELL) * CELL;
}

function ridge(base: number, a: number, b: number, c: number, s: number): string {
  let d = "";
  for (let x = 0; x < W; x += CELL) d += `M${x} ${ridgeTop(x, base, a, b, c, s)}h${CELL}V${H}h-${CELL}z`;
  return d;
}

function pine(x: number, ground: number, size: number): string {
  const u = size;
  let d = `M${x - u / 2} ${ground - u * 2}h${u}v${u * 2}h-${u}z`;
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const w = u * (2 + i * 2);
    d += `M${x - w / 2} ${ground - u * (tiers * 2 - i * 2) - u * 2}h${w}v${u * 2}h-${w}z`;
  }
  return d;
}

function disc(cx: number, cy: number, r: number): string {
  const c = 8;
  let d = "";
  for (let y = -r; y < r; y += c) {
    for (let x = -r; x < r; x += c) {
      const px = x + c / 2;
      const py = y + c / 2;
      if (px * px + py * py <= r * r) d += `M${cx + x} ${cy + y}h${c}v${c}h-${c}z`;
    }
  }
  return d;
}

const STARS: Array<[number, number, number]> = [
  [96, 68, 3], [220, 145, 3], [310, 52, 4], [440, 190, 3], [560, 74, 4], [690, 136, 3],
  [820, 48, 3], [940, 165, 4], [1070, 92, 3], [1190, 58, 4], [1310, 178, 3], [1460, 82, 4],
  [1540, 210, 3], [140, 270, 3], [390, 310, 3], [630, 285, 4], [890, 260, 3], [1140, 305, 3],
  [1390, 290, 4], [740, 200, 3], [1020, 230, 3],
];
const BRIGHT = new Set([2, 4, 9, 11, 15, 18]);

const SILICON_SKY = [
  "#131e2c", "#162434", "#1a2b3d", "#1e3247", "#233950", "#29425b",
  "#304b65", "#3a576d", "#476574", "#58757d",
];
const SILICON_BAND = 60;
const FAR_HILL = ridge(650, 64, 34, 14, 40);
const MID_HILL = ridge(730, 52, 30, 12, 180);
const NEAR_HILL = ridge(810, 36, 22, 10, 90);
const FRONT_HILL = ridge(860, 20, 12, 6, 300);
const MOON = disc(1220, 210, 44);
const MOON_GLOW = disc(1220, 210, 72);
const PINES = [80, 165, 250, 1340, 1430, 1515].map((x) => pine(x, ridgeTop(x, 860, 20, 12, 6, 300) + 4, 6)).join("");

const PCB_TRACES = [
  "M120 420h180l36 36h140",
  "M120 448h160l36 36h110",
  "M1080 510h160l32 -32h180",
  "M1120 544h136l32 -32h170",
  "M540 590h180l28 -28h140",
];
const PCB_PADS: Array<[number, number]> = [
  [120, 420], [476, 456], [120, 448], [426, 484], [1080, 510], [1452, 478], [540, 590], [888, 562],
];

function Silicon() {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" focusable="false" shapeRendering="crispEdges">
      {SILICON_SKY.map((c, i) => (
        <rect key={c} x="0" y={i * SILICON_BAND} width={W} height={i === SILICON_SKY.length - 1 ? H - i * SILICON_BAND : SILICON_BAND + 1} fill={c} />
      ))}
      <defs>
        <pattern id="wp-sil-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0V32" fill="none" stroke="rgba(160, 195, 220, 0.05)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="url(#wp-sil-grid)" />
      {STARS.map(([x, y, s], i) => (
        <rect key={i} x={x} y={y} width={s} height={s} fill={BRIGHT.has(i) ? "#e8f1f8" : "#9db8cf"} opacity={BRIGHT.has(i) ? 0.85 : 0.45} />
      ))}
      <path d={MOON_GLOW} fill="#9fd8d2" opacity="0.1" />
      <path d={MOON} fill="#d7ece3" opacity="0.78" />
      <g fill="none" stroke="#6aa98f" strokeWidth="2" opacity="0.18">
        {PCB_TRACES.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <g fill="#e3aa24" opacity="0.28">
        {PCB_PADS.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x - 3} y={y - 3} width="6" height="6" />
        ))}
      </g>
      <path d={FAR_HILL} fill="#2e4d59" />
      <path d={MID_HILL} fill="#234247" />
      <path d={NEAR_HILL} fill="#1b3738" />
      <path d={FRONT_HILL} fill="#12272a" />
      <path d={PINES} fill="#0d1d21" />
    </svg>
  );
}

function Slate() {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" focusable="false" shapeRendering="crispEdges">
      <defs>
        <pattern id="wp-slate-grid" width="8" height="8" patternUnits="userSpaceOnUse">
          <path d="M8 0H0V8" fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="#254454" />
      <rect width={W} height={H} fill="url(#wp-slate-grid)" />
      <rect x="0" y="0" width={W} height="3" fill="#32596d" opacity="0.45" />
    </svg>
  );
}

const SCHEM_NODES: Array<[number, number]> = [
  [1140, 480], [1220, 430], [1310, 490], [1400, 440], [1490, 500],
  [1180, 580], [1280, 590], [1380, 570], [1470, 620], [1545, 575],
  [1140, 680], [1240, 700], [1345, 710], [1450, 715], [1535, 695],
];
const SCHEM_EDGES: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [1, 5], [1, 6], [2, 6], [2, 7],
  [3, 7], [3, 8], [4, 8], [4, 9], [5, 6], [6, 7], [7, 8], [8, 9], [5, 10],
  [5, 11], [6, 11], [6, 12], [7, 12], [7, 13], [8, 13], [8, 14], [10, 11], [11, 12], [12, 13], [13, 14],
];

// Deterministic integer oscilloscope trace across bottom band
const WAVE_PATH = (() => {
  let d = "M0 780";
  for (let x = 0; x <= W; x += 20) {
    const phase = (x % 160) / 160;
    const dy = phase < 0.25 ? -28 : phase < 0.5 ? 0 : phase < 0.75 ? 28 : 0;
    d += ` L${x} ${780 + dy}`;
  }
  return d;
})();

function Schematic() {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <pattern id="wp-minor" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="rgba(130,175,215,0.08)" strokeWidth="1" />
        </pattern>
        <pattern id="wp-major" width="200" height="200" patternUnits="userSpaceOnUse">
          <path d="M200 0H0V200" fill="none" stroke="rgba(130,175,215,0.14)" strokeWidth="1" />
        </pattern>
        <radialGradient id="wp-glow" cx="78%" cy="68%" r="44%">
          <stop offset="0" stopColor="#1e5c45" stopOpacity="0.28" />
          <stop offset="1" stopColor="#1e5c45" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="#142336" />
      <rect width={W} height={H} fill="url(#wp-minor)" />
      <rect width={W} height={H} fill="url(#wp-major)" />
      <rect width={W} height={H} fill="url(#wp-glow)" />
      <path d={WAVE_PATH} fill="none" stroke="#4d8f75" strokeWidth="2" opacity="0.28" />
      <g stroke="rgba(123,194,162,0.32)" strokeWidth="1.2">
        {SCHEM_EDGES.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={SCHEM_NODES[a][0]} y1={SCHEM_NODES[a][1]} x2={SCHEM_NODES[b][0]} y2={SCHEM_NODES[b][1]} />
        ))}
      </g>
      <g>
        {SCHEM_NODES.map(([x, y], i) => (
          <rect key={i} x={x - 4} y={y - 4} width="8" height="8" fill={i % 4 === 1 ? "#e3aa24" : "#9fd8d2"} opacity="0.65" />
        ))}
      </g>
    </svg>
  );
}

const HORIZON_SKY = ["#0d1b33", "#112442", "#163052", "#1d3d61", "#264d6e"];

function Horizon() {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" focusable="false" shapeRendering="crispEdges">
      {HORIZON_SKY.map((c, i) => (
        <rect key={c} x="0" y={i * 120} width={W} height={i === HORIZON_SKY.length - 1 ? H - i * 120 : 121} fill={c} />
      ))}
      {STARS.map(([x, y, s], i) => (
        <rect key={i} x={x} y={y} width={s} height={s} fill="#d7e6f5" opacity={BRIGHT.has(i) ? 0.8 : 0.4} />
      ))}
      <path d={FAR_HILL} fill="#254759" />
      <path d={MID_HILL} fill="#1f4741" />
      <path d={NEAR_HILL} fill="#183b32" />
      <path d={FRONT_HILL} fill="#102923" />
      <path d={PINES} fill="#0a1c18" />
    </svg>
  );
}

const FIT_CSS: Record<WallpaperFitMode, React.CSSProperties["objectFit"]> = {
  fill: "cover",
  fit: "contain",
  stretch: "fill",
  center: "none",
};

export function Wallpaper() {
  const [id, setId] = usePref(PREF_KEYS.wallpaper, "silicon");
  const [settings] = useSettings();
  const [customUrl, setCustomUrl] = useState<string | null>(null);
  const [wpRevision, setWpRevision] = useState(0);

  useEffect(() => subscribeWallpapers(() => setWpRevision((v) => v + 1)), []);

  // Load IndexedDB Blob URL whenever a custom wallpaper is active
  useEffect(() => {
    if (!isCustomWallpaperId(id)) {
      const t = window.setTimeout(() => setCustomUrl(null), 0);
      return () => window.clearTimeout(t);
    }
    let url: string | null = null;
    let active = true;
    void getCustomWallpaper(id).then((rec) => {
      if (!active) return;
      if (rec?.blob) {
        url = URL.createObjectURL(rec.blob);
        setCustomUrl(url);
      } else {
        setCustomUrl(null);
      }
    });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, wpRevision]);

  // Optional Wallpaper Studio slideshow rotation
  useEffect(() => {
    if (!settings.slideshowEnabled) return;
    const ms = Math.max(10_000, settings.slideshowIntervalSec * 1000);
    const timer = window.setInterval(() => {
      void listCustomWallpapers().then((customs) => {
        const pool = [
          ...BUILTIN_WALLPAPERS.map((w) => w.id),
          ...customs.map((c) => `${CUSTOM_PREFIX}${c.id}`),
        ];
        if (pool.length <= 1) return;
        const idx = pool.indexOf(id);
        const next = pool[(idx + 1) % pool.length];
        setId(next);
      });
    }, ms);
    return () => window.clearInterval(timer);
  }, [id, setId, settings.slideshowEnabled, settings.slideshowIntervalSec]);

  if (isCustomWallpaperId(id) && customUrl) {
    return (
      <div className="wallpaper" data-wallpaper="custom" aria-hidden="true" style={{ background: "#0b0e14" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={customUrl}
          alt=""
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: FIT_CSS[settings.wallpaperFit],
            objectPosition: "center",
          }}
        />
      </div>
    );
  }

  const kind: WallpaperId =
    id === "slate" || id === "schematic" || id === "horizon" ? id : "silicon";
  return (
    <div className="wallpaper" data-wallpaper={kind} aria-hidden="true">
      {kind === "slate" ? (
        <Slate />
      ) : kind === "schematic" ? (
        <Schematic />
      ) : kind === "horizon" ? (
        <Horizon />
      ) : (
        <Silicon />
      )}
    </div>
  );
}
