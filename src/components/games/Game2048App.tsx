"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createGame2048, move2048, type Direction2048, type State2048 } from "@/lib/games/game2048";
import { getGameSave, recordGameResult, updateGameSave } from "@/lib/games/store";
import { playSound } from "@/lib/sound";

const TILE_BG: Record<number, string> = {
  0: "#141b25",
  2: "#1e293b",
  4: "#253447",
  8: "#1e5c45",
  16: "#166534",
  32: "#1d4ed8",
  64: "#2563eb",
  128: "#6d28d9",
  256: "#7c3aed",
  512: "#b45309",
  1024: "#d97706",
  2048: "#16a34a",
};

export function Game2048App() {
  const [game, setGame] = useState<State2048>(() => createGame2048());
  const [prev, setPrev] = useState<State2048 | null>(null);
  const [best, setBest] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    void getGameSave("2048").then((s) => setBest(s.bestScore));
  }, []);

  const doMove = useCallback(
    (dir: Direction2048) => {
      setGame((cur) => {
        const next = move2048(cur, dir);
        if (next === cur) return cur;
        setPrev(cur);
        playSound("click");
        if (next.score > best) {
          setBest(next.score);
          void updateGameSave("2048", (p) => ({ ...p, bestScore: Math.max(p.bestScore, next.score) }));
        }
        if (next.status === "won" && cur.status !== "won") {
          playSound("notify");
          void recordGameResult("2048", "win", next.score);
        } else if (next.status === "lost") {
          playSound("error");
          void recordGameResult("2048", "loss", next.score);
        }
        return next;
      });
    },
    [best],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "arrowup" || k === "w") { e.preventDefault(); doMove("up"); }
      else if (k === "arrowdown" || k === "s") { e.preventDefault(); doMove("down"); }
      else if (k === "arrowleft" || k === "a") { e.preventDefault(); doMove("left"); }
      else if (k === "arrowright" || k === "d") { e.preventDefault(); doMove("right"); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [doMove]);

  const restart = () => {
    setGame(createGame2048());
    setPrev(null);
    playSound("open");
  };

  return (
    <div
      className="flex h-full min-h-0 flex-col items-center gap-3 p-3"
      style={{ background: "#0d1219", color: "#eef2f8", touchAction: "none" }}
      onTouchStart={(e) => {
        const t = e.touches[0];
        touchStart.current = { x: t.clientX, y: t.clientY };
      }}
      onTouchEnd={(e) => {
        if (!touchStart.current) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - touchStart.current.x;
        const dy = t.clientY - touchStart.current.y;
        touchStart.current = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
        if (Math.abs(dx) > Math.abs(dy)) doMove(dx > 0 ? "right" : "left");
        else doMove(dy > 0 ? "down" : "up");
      }}
    >
      <div className="flex w-full max-w-[360px] items-center justify-between gap-2">
        <div className="flex gap-2 text-[12.5px]" style={{ fontFamily: "var(--font-mono)" }}>
          <span className="rounded px-2 py-1" style={{ background: "#141b25" }}>Score: <strong>{game.score}</strong></span>
          <span className="rounded px-2 py-1" style={{ background: "#141b25" }}>Best: <strong>{best}</strong></span>
        </div>
        <div className="flex gap-1">
          <button type="button" className="btn btn-sm" disabled={!prev} onClick={() => { if (prev) { setGame(prev); setPrev(null); } }}>Undo</button>
          <button type="button" className="btn btn-sm btn-primary" onClick={restart}>Restart</button>
        </div>
      </div>

      {game.status === "won" && (
        <div className="flex w-full max-w-[360px] items-center justify-between rounded px-3 py-1.5 text-[13px]" style={{ background: "#14532d" }}>
          <span>You reached 2048!</span>
          <button type="button" className="btn btn-sm" onClick={() => setGame((g) => ({ ...g, keepPlaying: true, status: "playing" }))}>
            Keep Playing
          </button>
        </div>
      )}
      {game.status === "lost" && (
        <div className="w-full max-w-[360px] rounded px-3 py-1.5 text-center text-[13px]" style={{ background: "#450a0a" }}>
          No moves left. Press Restart to play again.
        </div>
      )}

      <div
        style={{
          width: "min(360px, 100%)",
          aspectRatio: "1",
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 8,
          padding: 8,
          borderRadius: 8,
          background: "#0a0e14",
          border: "1px solid #1f2836",
        }}
      >
        {game.board.map((v, i) => (
          <div
            key={i}
            style={{
              borderRadius: 6,
              background: TILE_BG[v] ?? "#4ade80",
              color: "#f8fafc",
              display: "grid",
              placeItems: "center",
              fontFamily: "var(--font-mono)",
              fontWeight: 700,
              fontSize: v >= 1024 ? 20 : v >= 128 ? 24 : 28,
            }}
          >
            {v > 0 ? v : ""}
          </div>
        ))}
      </div>
      <p className="m-0 text-[11.5px]" style={{ color: "#94a3b8" }}>Use Arrow keys, WASD, or swipe gestures to merge tiles.</p>
    </div>
  );
}
