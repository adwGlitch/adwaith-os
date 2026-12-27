"use client";

import { isSoundOn } from "./prefs";
import { readSettings } from "./settings/store";

/**
 * Original, synthesized UI sounds using WebAudio oscillators — zero external audio files.
 * Muted by default until enabled by the user (or triggered explicitly via unmute/toggle).
 */
export type SoundName =
  | "open"
  | "close"
  | "click"
  | "error"
  | "poweron"
  | "boot"
  | "shutdown"
  | "notify"
  | "coin";

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx ??= new Ctor();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  c: AudioContext,
  freq: number,
  start: number,
  dur: number,
  type: OscillatorType = "triangle",
  gain = 0.032,
) {
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime + start);
  g.gain.setValueAtTime(0.0001, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, c.currentTime + start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  osc.connect(g).connect(c.destination);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + dur + 0.02);
}

const PATTERNS: Record<SoundName, Array<[freq: number, start: number, dur: number, type?: OscillatorType]>> = {
  click: [[860, 0, 0.035, "triangle"]],
  open: [
    [494, 0, 0.06, "triangle"],
    [740, 0.06, 0.09, "triangle"],
  ],
  close: [
    [659, 0, 0.06, "triangle"],
    [440, 0.06, 0.08, "triangle"],
  ],
  error: [
    [196, 0, 0.11, "square"],
    [147, 0.11, 0.16, "square"],
  ],
  notify: [
    [587, 0, 0.07, "sine"],
    [880, 0.07, 0.12, "sine"],
  ],
  coin: [
    [784, 0, 0.05, "square"],
    [1046, 0.05, 0.08, "square"],
  ],
  poweron: [
    [165, 0, 0.09, "sine"],
    [330, 0.06, 0.12, "triangle"],
    [660, 0.16, 0.16, "sine"],
  ],
  boot: [
    [330, 0, 0.11, "triangle"],
    [440, 0.11, 0.11, "triangle"],
    [554, 0.22, 0.11, "triangle"],
    [659, 0.33, 0.28, "sine"],
  ],
  shutdown: [
    [523, 0, 0.08, "triangle"],
    [392, 0.08, 0.1, "triangle"],
    [262, 0.18, 0.22, "sine"],
  ],
};

export function playSound(name: SoundName, force = false): void {
  const settings = readSettings();
  if (!force) {
    if (name === "poweron" || name === "boot") {
      if (!settings.startupSound && !isSoundOn()) return;
    } else if (name === "notify") {
      if (!settings.notificationSound || !isSoundOn() || settings.dnd) return;
    } else if (!isSoundOn()) {
      return;
    }
  }
  const c = audio();
  if (!c) return;
  const volScale = Math.max(0, Math.min(1, settings.masterVolume / 100));
  if (volScale <= 0 && !force) return;
  const gain = 0.032 * (volScale > 0 ? volScale : 0.7);
  for (const [f, s, d, t] of PATTERNS[name]) tone(c, f, s, d, t ?? "triangle", gain);
}
