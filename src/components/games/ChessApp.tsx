"use client";

import { useMemo, useState } from "react";
import { Chess, type Square } from "chess.js";
import { recordGameResult } from "@/lib/games/store";
import { playSound } from "@/lib/sound";

const GLYPH: Record<string, string> = {
  wp: "♙", wn: "♘", wb: "♗", wr: "♖", wq: "♕", wk: "♔",
  bp: "♟", bn: "♞", bb: "♝", br: "♜", bq: "♛", bk: "♚",
};

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];

export function ChessApp() {
  const [fen, setFen] = useState(() => new Chess().fen());
  const [selected, setSelected] = useState<Square | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [lastMove, setLastMove] = useState<[Square, Square] | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [fenStack, setFenStack] = useState<string[]>([]);

  const game = useMemo(() => new Chess(fen), [fen]);
  const legalTargets = useMemo(() => {
    if (!selected) return new Set<Square>();
    const moves = game.moves({ square: selected, verbose: true });
    return new Set(moves.map((m) => m.to));
  }, [game, selected]);

  const statusText = useMemo(() => {
    if (game.isCheckmate()) return `Checkmate! ${game.turn() === "w" ? "Black" : "White"} wins.`;
    if (game.isStalemate()) return "Stalemate — Draw.";
    if (game.isDraw()) return "Draw.";
    if (game.inCheck()) return `${game.turn() === "w" ? "White" : "Black"} to move (Check!)`;
    return `${game.turn() === "w" ? "White" : "Black"} to move`;
  }, [game]);

  const onSquareClick = (sq: Square) => {
    if (game.isGameOver()) return;
    if (selected && legalTargets.has(sq)) {
      const next = new Chess(fen);
      const res = next.move({ from: selected, to: sq, promotion: "q" });
      if (res) {
        setFenStack((s) => [...s, fen]);
        setHistory((h) => [...h, res.san]);
        setFen(next.fen());
        setLastMove([selected, sq]);
        setSelected(null);
        playSound(next.inCheck() ? "notify" : "click");
        if (next.isCheckmate()) void recordGameResult("chess", "win", history.length + 1);
        else if (next.isDraw()) void recordGameResult("chess", "draw", history.length + 1);
        return;
      }
    }
    const piece = game.get(sq);
    if (piece && piece.color === game.turn()) {
      setSelected(sq === selected ? null : sq);
    } else {
      setSelected(null);
    }
  };

  const undo = () => {
    if (fenStack.length === 0) return;
    const prev = fenStack[fenStack.length - 1];
    setFenStack((s) => s.slice(0, -1));
    setHistory((h) => h.slice(0, -1));
    setFen(prev);
    setSelected(null);
    setLastMove(null);
  };

  const restart = () => {
    setFen(new Chess().fen());
    setSelected(null);
    setLastMove(null);
    setHistory([]);
    setFenStack([]);
    playSound("open");
  };

  const rows = flipped ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
  const cols = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-3 md:flex-row" style={{ background: "#0d1219", color: "#eef2f8" }}>
      <div className="flex flex-1 flex-col items-center justify-center gap-2">
        <div
          style={{
            width: "min(400px, 100%)",
            aspectRatio: "1",
            display: "grid",
            gridTemplateColumns: "repeat(8, 1fr)",
            border: "2px solid #334155",
            borderRadius: 4,
            overflow: "hidden",
          }}
        >
          {rows.map((r) =>
            cols.map((c) => {
              const sq = `${FILES[c]}${r + 1}` as Square;
              const isDark = (r + c) % 2 === 0;
              const piece = game.get(sq);
              const isSel = selected === sq;
              const isTarget = legalTargets.has(sq);
              const isLast = lastMove && (lastMove[0] === sq || lastMove[1] === sq);
              const bg = isSel
                ? "#22c55e"
                : isLast
                  ? isDark ? "#3b5249" : "#a3e635"
                  : isDark ? "#1e3a4c" : "#cbd5e1";

              return (
                <button
                  key={sq}
                  type="button"
                  onClick={() => onSquareClick(sq)}
                  aria-label={`${sq}${piece ? ` ${piece.color === "w" ? "white" : "black"} ${piece.type}` : ""}`}
                  style={{
                    background: bg,
                    color: piece?.color === "w" ? "#f8fafc" : "#0f172a",
                    textShadow: piece?.color === "w" ? "0 1px 2px rgba(0,0,0,0.85)" : "none",
                    display: "grid",
                    placeItems: "center",
                    fontSize: "clamp(20px, 5vw, 34px)",
                    lineHeight: 1,
                    position: "relative",
                    border: 0,
                    padding: 0,
                    cursor: "pointer",
                  }}
                >
                  {piece ? GLYPH[`${piece.color}${piece.type}`] : ""}
                  {isTarget && !piece && (
                    <span
                      aria-hidden="true"
                      style={{ width: 10, height: 10, borderRadius: "50%", background: "rgba(34, 197, 94, 0.72)", position: "absolute" }}
                    />
                  )}
                  {isTarget && piece && (
                    <span
                      aria-hidden="true"
                      style={{ inset: 2, border: "2px solid #22c55e", borderRadius: 4, position: "absolute" }}
                    />
                  )}
                </button>
              );
            }),
          )}
        </div>
      </div>

      <aside className="flex shrink-0 flex-col gap-2 rounded p-3 md:w-[210px]" style={{ background: "#0a0e14", border: "1px solid #1f2836" }}>
        <strong className="text-[14px]">CHESS.exe (2-Player)</strong>
        <div className="rounded px-2 py-1.5 text-[12.5px]" style={{ background: "#141b25", color: game.inCheck() ? "#fbbf24" : "#e2e8f0" }}>
          {statusText}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className="btn btn-sm" onClick={undo} disabled={fenStack.length === 0}>Undo</button>
          <button type="button" className="btn btn-sm" onClick={() => setFlipped((f) => !f)}>Flip</button>
          <button type="button" className="btn btn-sm btn-primary" onClick={restart}>Restart</button>
        </div>
        <div className="mt-1 text-[11px] uppercase tracking-wider" style={{ color: "#94a3b8" }}>Move History</div>
        <div className="scroll-retro flex-1 overflow-y-auto rounded p-2 text-[12px]" style={{ background: "#111722", fontFamily: "var(--font-mono)" }}>
          {history.length === 0 ? (
            <span style={{ color: "#64748b" }}>No moves yet.</span>
          ) : (
            <ol className="m-0 pl-5">
              {history.map((m, i) => <li key={i}>{m}</li>)}
            </ol>
          )}
        </div>
      </aside>
    </div>
  );
}
