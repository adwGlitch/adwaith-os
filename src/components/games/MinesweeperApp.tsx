"use client";

import { useEffect, useState } from "react";
import {
  createEmptyBoard,
  DIFFICULTIES,
  revealCell,
  toggleFlag,
  type Difficulty,
  type MinesweeperState,
} from "@/lib/games/minesweeper";
import { getGameSave, recordGameResult } from "@/lib/games/store";
import { playSound } from "@/lib/sound";

const NUM_COLORS: Record<number, string> = {
  1: "#60a5fa",
  2: "#4ade80",
  3: "#f87171",
  4: "#a78bfa",
  5: "#fb923c",
  6: "#2dd4bf",
  7: "#e2e8f0",
  8: "#94a3b8",
};

export function MinesweeperApp() {
  const [difficulty, setDifficulty] = useState<Difficulty>("beginner");
  const [game, setGame] = useState<MinesweeperState>(() => createEmptyBoard("beginner"));
  const [flagMode, setFlagMode] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [bestTime, setBestTime] = useState<number | undefined>(undefined);

  useEffect(() => {
    void getGameSave("minesweeper").then((s) => setBestTime(s.bestTimeSec));
  }, []);

  useEffect(() => {
    if (!game.started || game.status !== "playing") return;
    const t = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(t);
  }, [game.started, game.status]);

  const restart = (diff: Difficulty = difficulty) => {
    setDifficulty(diff);
    setGame(createEmptyBoard(diff));
    setElapsed(0);
    playSound("open");
  };

  const handleCell = (idx: number, forceFlag = false) => {
    if (game.status !== "playing") return;
    if (forceFlag || flagMode) {
      setGame((g) => toggleFlag(g, idx));
      playSound("click");
      return;
    }
    const next = revealCell(game, idx);
    setGame(next);
    if (next.status === "won") {
      playSound("notify");
      void recordGameResult("minesweeper", "win", Math.max(0, 1000 - elapsed), elapsed).then((s) =>
        setBestTime(s.bestTimeSec),
      );
    } else if (next.status === "lost") {
      playSound("error");
      void recordGameResult("minesweeper", "loss", 0);
    }
  };

  const remaining = game.mines - game.flags;
  const cellPx = difficulty === "expert" ? 24 : difficulty === "intermediate" ? 26 : 34;

  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5 p-3" style={{ background: "#0d1219", color: "#eef2f8" }}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(DIFFICULTIES) as Difficulty[]).map((d) => (
            <button key={d} type="button" className={`btn btn-sm ${difficulty === d ? "btn-primary" : ""}`} onClick={() => restart(d)}>
              {d[0].toUpperCase() + d.slice(1)}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-[12.5px]" style={{ fontFamily: "var(--font-mono)" }}>
          <span>⚑ {remaining}</span>
          <span>⏱ {elapsed}s</span>
          {bestTime !== undefined && <span>Best: {bestTime}s</span>}
          <button type="button" className={`btn btn-sm ${flagMode ? "btn-primary" : ""}`} onClick={() => setFlagMode((v) => !v)}>
            {flagMode ? "Flag Mode: On" : "Flag Mode"}
          </button>
          <button type="button" className="btn btn-sm" onClick={() => restart(difficulty)}>Restart</button>
        </div>
      </div>

      {game.status !== "playing" && (
        <div
          className="rounded px-3 py-1.5 text-center text-[13px] font-semibold"
          style={{ background: game.status === "won" ? "#14532d" : "#450a0a", color: game.status === "won" ? "#dcfce7" : "#fecaca" }}
        >
          {game.status === "won" ? `Board cleared in ${elapsed}s!` : "Boom! Hit a mine. Press Restart to try again."}
        </div>
      )}

      <div className="scroll-retro grid flex-1 place-items-center overflow-auto rounded p-2" style={{ background: "#080b10", border: "1px solid #1f2836" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${game.cols}, ${cellPx}px)`,
            gap: 2,
          }}
        >
          {game.cells.map((c, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleCell(idx)}
              onContextMenu={(e) => {
                e.preventDefault();
                handleCell(idx, true);
              }}
              aria-label={c.flagged ? "Flagged cell" : c.revealed ? (c.mine ? "Mine" : `${c.adj}`) : "Hidden cell"}
              style={{
                width: cellPx,
                height: cellPx,
                borderRadius: 2,
                background: c.revealed ? (c.mine ? "#991b1b" : "#111827") : "#243041",
                border: c.revealed ? "1px solid #1f2937" : "1px solid #475569",
                color: c.revealed ? (c.mine ? "#fff" : NUM_COLORS[c.adj] ?? "#e2e8f0") : "#f59e0b",
                fontFamily: "var(--font-mono)",
                fontWeight: 700,
                fontSize: 13,
                display: "grid",
                placeItems: "center",
                padding: 0,
              }}
            >
              {c.revealed ? (c.mine ? "✹" : c.adj > 0 ? c.adj : "") : c.flagged ? "⚑" : ""}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
