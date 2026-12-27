"use client";

import { useEffect, useMemo, useState } from "react";
import { GAMES_REGISTRY, type GameRegistryEntry } from "@/lib/games/registry";
import {
  getAllGameSaves,
  markGamePlayed,
  subscribeGames,
  toggleFavoriteGame,
  type GameSaveRecord,
} from "@/lib/games/store";
import { useWm } from "@/components/os/WindowManager";
import { PixelIcon } from "@/components/os/PixelIcon";

export function GamesCenterApp() {
  const { open } = useWm();
  const [saves, setSaves] = useState<Record<string, GameSaveRecord>>({});
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [helpGame, setHelpGame] = useState<GameRegistryEntry | null>(null);

  useEffect(() => {
    const load = () => void getAllGameSaves().then(setSaves);
    const t = window.setTimeout(load, 0);
    const unsub = subscribeGames(load);
    return () => {
      window.clearTimeout(t);
      unsub();
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GAMES_REGISTRY.filter(
      (g) =>
        (category === "All" || (category === "Favorites" ? saves[g.id]?.favorite : g.category === category)) &&
        (!q || g.title.toLowerCase().includes(q) || g.description.toLowerCase().includes(q)),
    );
  }, [category, query, saves]);

  const launch = (g: GameRegistryEntry) => {
    void markGamePlayed(g.id);
    open(g.appId);
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-4" style={{ background: "#0d1219", color: "#eef2f8" }}>
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="m-0 text-[20px] font-semibold" style={{ fontFamily: "var(--font-pixel)", letterSpacing: "0.06em" }}>
            GAMES<span style={{ color: "var(--os-accent, #4ade80)" }}>.exe</span> — Classic Games Center
          </h1>
          <p className="m-0 text-[12.5px]" style={{ color: "#94a3b8" }}>
            Six playable classic PC games with IndexedDB scores, stats &amp; favorites.
          </p>
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search games…"
          aria-label="Search games"
          className="rounded px-2.5 py-1.5 text-[12.5px]"
          style={{ background: "#141b25", color: "#eef2f8", border: "1px solid #2c384b" }}
        />
      </header>

      <div className="flex flex-wrap gap-1.5">
        {["All", "Favorites", "Card", "Puzzle", "Board", "Arcade"].map((cat) => (
          <button
            key={cat}
            type="button"
            className={`btn btn-sm ${category === cat ? "btn-primary" : ""}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="scroll-retro grid flex-1 grid-cols-1 gap-3 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((g) => {
          const st = saves[g.id];
          return (
            <article
              key={g.id}
              className="flex flex-col justify-between gap-2 rounded p-3"
              style={{ background: "#131922", border: "1px solid #263041" }}
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="grid h-9 w-9 place-items-center rounded" style={{ background: g.tone }}>
                      <PixelIcon name={g.icon} size={22} />
                    </div>
                    <div>
                      <h2 className="m-0 text-[15px] font-semibold">{g.title}</h2>
                      <span className="text-[11px]" style={{ color: "#94a3b8" }}>
                        {g.category} · {g.difficulty}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={st?.favorite ? `Unfavorite ${g.title}` : `Favorite ${g.title}`}
                    onClick={() => void toggleFavoriteGame(g.id)}
                    style={{ color: st?.favorite ? "#facc15" : "#64748b", fontSize: 18, background: "transparent", border: 0, cursor: "pointer" }}
                  >
                    {st?.favorite ? "★" : "☆"}
                  </button>
                </div>
                <p className="m-0 text-[12.5px] leading-snug" style={{ color: "#cbd5e1" }}>
                  {g.description}
                </p>
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <div className="flex gap-3 text-[11px]" style={{ color: "#94a3b8", fontFamily: "var(--font-mono)" }}>
                  <span>Best: {st?.bestScore ?? 0}</span>
                  <span>Wins: {st?.wins ?? 0}</span>
                  <span>Plays: {st?.plays ?? 0}</span>
                </div>
                <div className="flex gap-1.5">
                  <button type="button" className="btn btn-sm btn-primary flex-1" onClick={() => launch(g)}>
                    Play {g.title}
                  </button>
                  <button type="button" className="btn btn-sm" onClick={() => setHelpGame(g)}>
                    Rules
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {helpGame && (
        <div className="rounded p-3" style={{ background: "#0a0e14", border: "1px solid var(--os-accent, #4ade80)" }}>
          <div className="mb-1 flex items-center justify-between">
            <strong>{helpGame.title} — Rules &amp; Controls ({helpGame.inputs})</strong>
            <button type="button" className="btn btn-sm" onClick={() => setHelpGame(null)}>Close</button>
          </div>
          <ul className="m-0 pl-5 text-[12.5px]" style={{ color: "#cbd5e1" }}>
            {helpGame.instructions.map((line, i) => <li key={i}>{line}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
