"use client";

import { useEffect, useState } from "react";
import { bestMove, checkWinner, type TttBoard } from "@/lib/games/tictactoe";
import { getGameSave, recordGameResult } from "@/lib/games/store";
import { playSound } from "@/lib/sound";

export function TicTacToeApp() {
  const [board, setBoard] = useState<TttBoard>(() => Array(9).fill(null));
  const [turn, setTurn] = useState<"X" | "O">("X");
  const [mode, setMode] = useState<"cpu" | "2p">("cpu");
  const [stats, setStats] = useState({ wins: 0, losses: 0, draws: 0 });

  useEffect(() => {
    void getGameSave("tictactoe").then((s) =>
      setStats({ wins: s.wins, losses: s.losses, draws: s.draws }),
    );
  }, []);

  const result = checkWinner(board);

  const playAt = (i: number) => {
    if (board[i] || result.winner) return;
    const next = [...board];
    next[i] = turn;
    setBoard(next);
    playSound("click");

    const after = checkWinner(next);
    if (after.winner) {
      const outcome = after.winner === "draw" ? "draw" : after.winner === "X" ? "win" : "loss";
      void recordGameResult("tictactoe", outcome, outcome === "win" ? 1 : 0).then((s) =>
        setStats({ wins: s.wins, losses: s.losses, draws: s.draws }),
      );
      return;
    }

    if (mode === "cpu" && turn === "X") {
      const aiIdx = bestMove(next, "O");
      if (aiIdx >= 0) {
        const withAi = next.map((v, idx) => (idx === aiIdx ? "O" : v));
        setBoard(withAi);
        const aiAfter = checkWinner(withAi);
        if (aiAfter.winner) {
          const outcome = aiAfter.winner === "draw" ? "draw" : aiAfter.winner === "X" ? "win" : "loss";
          void recordGameResult("tictactoe", outcome, outcome === "win" ? 1 : 0).then((s) =>
            setStats({ wins: s.wins, losses: s.losses, draws: s.draws }),
          );
        }
        return;
      }
    }

    setTurn(turn === "X" ? "O" : "X");
  };

  const restart = () => {
    setBoard(Array(9).fill(null));
    setTurn("X");
    playSound("open");
  };

  return (
    <div className="flex h-full min-h-0 flex-col items-center justify-center gap-3 p-4" style={{ background: "#0d1219", color: "#eef2f8" }}>
      <div className="flex gap-2">
        <button type="button" className={`btn btn-sm ${mode === "cpu" ? "btn-primary" : ""}`} onClick={() => { setMode("cpu"); restart(); }}>
          vs Computer
        </button>
        <button type="button" className={`btn btn-sm ${mode === "2p" ? "btn-primary" : ""}`} onClick={() => { setMode("2p"); restart(); }}>
          2-Player
        </button>
        <button type="button" className="btn btn-sm" onClick={restart}>Restart</button>
      </div>

      <div className="text-[14px]" style={{ color: result.winner ? "var(--os-accent, #4ade80)" : "#cbd5e1" }}>
        {result.winner === "draw" ? "It's a Draw!" : result.winner ? `${result.winner} Wins!` : `${turn}'s Turn`}
      </div>

      <div className="grid w-full max-w-[264px] grid-cols-3 gap-2">
        {board.map((v, i) => {
          const winCell = result.line?.includes(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => playAt(i)}
              aria-label={`Cell ${i + 1}${v ? ` ${v}` : ""}`}
              style={{
                aspectRatio: "1",
                width: "100%",
                borderRadius: 8,
                background: winCell ? "#14532d" : "#141b25",
                border: winCell ? "2px solid #4ade80" : "1px solid #2c384b",
                color: v === "X" ? "#4ade80" : "#60a5fa",
                fontSize: 34,
                fontWeight: 700,
                fontFamily: "var(--font-mono)",
                cursor: "pointer",
              }}
            >
              {v ?? ""}
            </button>
          );
        })}
      </div>

      <div className="flex gap-3 text-[12px]" style={{ color: "#94a3b8", fontFamily: "var(--font-mono)" }}>
        <span>Wins: {stats.wins}</span>
        <span>Losses: {stats.losses}</span>
        <span>Draws: {stats.draws}</span>
      </div>
    </div>
  );
}
