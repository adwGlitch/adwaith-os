"use client";

import { useEffect, useState } from "react";
import {
  dealSolitaire,
  drawFromStock,
  isRed,
  moveCards,
  rankLabel,
  SUIT_SYMBOL,
  SUITS,
  type Card,
  type SolitaireSource,
  type SolitaireState,
} from "@/lib/games/solitaire";
import { getGameSave, recordGameResult, updateGameSave } from "@/lib/games/store";
import { playSound } from "@/lib/sound";

function CardView({
  card,
  selected,
  onClick,
  compact,
}: {
  card: Card;
  selected?: boolean;
  onClick?: () => void;
  compact?: boolean;
}) {
  if (!card.faceUp) {
    return (
      <div
        style={{
          height: compact ? 22 : 76,
          borderRadius: 5,
          background: "repeating-linear-gradient(45deg, #1d3557 0 5px, #14253d 5px 10px)",
          border: "1px solid #3b587a",
        }}
      />
    );
  }
  const color = isRed(card.suit) ? "#dc2626" : "#0f172a";
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        width: "100%",
        height: compact ? 28 : 76,
        borderRadius: 5,
        background: "#f8fafc",
        color,
        border: selected ? "2px solid var(--os-accent, #4ade80)" : "1px solid #94a3b8",
        display: "flex",
        alignItems: compact ? "center" : "flex-start",
        justifyContent: "space-between",
        padding: compact ? "2px 3px" : "4px 4px",
        fontFamily: "var(--font-mono)",
        fontWeight: 700,
        fontSize: compact ? 11 : 12,
        cursor: "pointer",
      }}
    >
      <span>{rankLabel(card.rank)}</span>
      <span>{SUIT_SYMBOL[card.suit]}</span>
    </button>
  );
}

export function SolitaireApp() {
  const [drawCount, setDrawCount] = useState<1 | 3>(1);
  const [game, setGame] = useState<SolitaireState>(() => dealSolitaire(1));
  const [history, setHistory] = useState<SolitaireState[]>([]);
  const [selected, setSelected] = useState<SolitaireSource | null>(null);
  const [bestScore, setBestScore] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    void getGameSave<SolitaireState>("solitaire").then((save) => {
      setBestScore(save.bestScore);
    });
  }, []);

  useEffect(() => {
    if (game.won) return;
    const t = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(t);
  }, [game.won]);

  const apply = (next: SolitaireState) => {
    setHistory((h) => [...h.slice(-24), game]);
    setGame(next);
    setSelected(null);
    if (next.won) {
      playSound("notify");
      void recordGameResult("solitaire", "win", next.score, elapsed).then((s) => setBestScore(s.bestScore));
    } else if (next.score > bestScore) {
      void updateGameSave("solitaire", (p) => ({ ...p, bestScore: next.score })).then((s) => setBestScore(s.bestScore));
    }
  };

  const newGame = (mode: 1 | 3 = drawCount) => {
    setDrawCount(mode);
    setGame(dealSolitaire(mode));
    setHistory([]);
    setSelected(null);
    setElapsed(0);
    playSound("open");
  };

  const undo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setGame(prev);
    setSelected(null);
  };

  const tryMoveTo = (dest: { zone: "tableau"; col: number } | { zone: "foundation"; index: number }) => {
    if (!selected) return;
    const res = moveCards(game, selected, dest);
    if (res) {
      playSound("click");
      apply(res);
    } else {
      setSelected(null);
    }
  };

  const isSelected = (src: SolitaireSource): boolean => {
    if (!selected || selected.zone !== src.zone) return false;
    if (src.zone === "waste") return true;
    if (src.zone === "foundation" && selected.zone === "foundation") return src.index === selected.index;
    if (src.zone === "tableau" && selected.zone === "tableau") {
      return src.col === selected.col && src.cardIndex === selected.cardIndex;
    }
    return false;
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-3" style={{ background: "#0e221b", color: "#eef2f8" }}>
      <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className="btn btn-sm btn-primary" onClick={() => newGame(drawCount)}>New Game</button>
          <button type="button" className="btn btn-sm" disabled={history.length === 0} onClick={undo}>Undo</button>
          <button type="button" className={`btn btn-sm ${drawCount === 1 ? "btn-primary" : ""}`} onClick={() => newGame(1)}>Draw 1</button>
          <button type="button" className={`btn btn-sm ${drawCount === 3 ? "btn-primary" : ""}`} onClick={() => newGame(3)}>Draw 3</button>
        </div>
        <div className="flex gap-3" style={{ fontFamily: "var(--font-mono)" }}>
          <span>Moves: {game.moves}</span>
          <span>Score: {game.score}</span>
          <span>Best: {bestScore}</span>
          <span>{elapsed}s</span>
        </div>
      </div>

      {game.won && (
        <div className="rounded p-2 text-center text-[14px] font-semibold" style={{ background: "#14532d", color: "#dcfce7" }}>
          You won Solitaire! Score: {game.score} · Time: {elapsed}s
        </div>
      )}

      {/* Top row: Stock, Waste, Foundations */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        <button
          type="button"
          onClick={() => apply(drawFromStock(game))}
          style={{
            height: 76,
            borderRadius: 5,
            background: game.stock.length > 0 ? "#1e3a5f" : "#102820",
            border: "1px dashed #64748b",
            color: "#e2e8f0",
            fontSize: 12,
          }}
        >
          {game.stock.length > 0 ? `Stock (${game.stock.length})` : "↻ Reset"}
        </button>

        <div>
          {game.waste.length > 0 ? (
            <CardView
              card={game.waste[game.waste.length - 1]}
              selected={isSelected({ zone: "waste" })}
              onClick={() => setSelected(isSelected({ zone: "waste" }) ? null : { zone: "waste" })}
            />
          ) : (
            <div style={{ height: 76, borderRadius: 5, border: "1px dashed #334155" }} />
          )}
        </div>

        <div />

        {SUITS.map((suit, fi) => {
          const pile = game.foundations[fi];
          const top = pile[pile.length - 1];
          return (
            <div key={suit} onClick={() => (selected ? tryMoveTo({ zone: "foundation", index: fi }) : top && setSelected({ zone: "foundation", index: fi }))}>
              {top ? (
                <CardView card={top} selected={isSelected({ zone: "foundation", index: fi })} />
              ) : (
                <div
                  style={{
                    height: 76,
                    borderRadius: 5,
                    border: "1px dashed #475569",
                    display: "grid",
                    placeItems: "center",
                    fontSize: 22,
                    color: isRed(suit) ? "#f87171" : "#94a3b8",
                    cursor: "pointer",
                  }}
                >
                  {SUIT_SYMBOL[suit]}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Tableau */}
      <div className="scroll-retro grid flex-1 grid-cols-7 gap-1 overflow-y-auto pt-1 sm:gap-2">
        {game.tableau.map((col, ci) => (
          <div key={ci} className="flex flex-col gap-1">
            {col.length === 0 ? (
              <button
                type="button"
                onClick={() => tryMoveTo({ zone: "tableau", col: ci })}
                style={{
                  height: 76,
                  borderRadius: 5,
                  border: "1px dashed #475569",
                  background: "transparent",
                  color: "#64748b",
                  fontSize: 12,
                }}
              >
                K
              </button>
            ) : (
              col.map((c, idx) => (
                <CardView
                  key={c.id}
                  card={c}
                  compact={idx < col.length - 1}
                  selected={isSelected({ zone: "tableau", col: ci, cardIndex: idx })}
                  onClick={() => {
                    if (!c.faceUp) return;
                    if (selected && !isSelected({ zone: "tableau", col: ci, cardIndex: idx })) {
                      tryMoveTo({ zone: "tableau", col: ci });
                    } else {
                      setSelected(isSelected({ zone: "tableau", col: ci, cardIndex: idx }) ? null : { zone: "tableau", col: ci, cardIndex: idx });
                    }
                  }}
                />
              ))
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
