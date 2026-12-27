"use client";

import { idbGet, idbGetAll, idbPut, STORES } from "@/lib/storage/idb";
import type { GameId } from "./registry";

export interface GameSaveRecord<T = unknown> {
  gameId: GameId;
  bestScore: number;
  bestTimeSec?: number;
  wins: number;
  losses: number;
  draws: number;
  plays: number;
  favorite: boolean;
  lastPlayedAt: number;
  state?: T;
}

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
export const subscribeGames = (cb: () => void): (() => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export function emptyGameSave(gameId: GameId): GameSaveRecord {
  return {
    gameId,
    bestScore: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    plays: 0,
    favorite: false,
    lastPlayedAt: 0,
  };
}

export async function getAllGameSaves(): Promise<Record<string, GameSaveRecord>> {
  const rows = await idbGetAll<GameSaveRecord>(STORES.games);
  const map: Record<string, GameSaveRecord> = {};
  for (const r of rows) map[r.gameId] = r;
  return map;
}

export async function getGameSave<T = unknown>(gameId: GameId): Promise<GameSaveRecord<T>> {
  const existing = await idbGet<GameSaveRecord<T>>(STORES.games, gameId);
  return existing ?? (emptyGameSave(gameId) as GameSaveRecord<T>);
}

export async function updateGameSave<T = unknown>(
  gameId: GameId,
  updater: (prev: GameSaveRecord<T>) => GameSaveRecord<T>,
): Promise<GameSaveRecord<T>> {
  const prev = await getGameSave<T>(gameId);
  const next = updater(prev);
  await idbPut(STORES.games, next);
  emit();
  return next;
}

export async function recordGameResult(
  gameId: GameId,
  outcome: "win" | "loss" | "draw",
  score = 0,
  timeSec?: number,
): Promise<GameSaveRecord> {
  return updateGameSave(gameId, (prev) => ({
    ...prev,
    plays: prev.plays + 1,
    wins: prev.wins + (outcome === "win" ? 1 : 0),
    losses: prev.losses + (outcome === "loss" ? 1 : 0),
    draws: prev.draws + (outcome === "draw" ? 1 : 0),
    bestScore: Math.max(prev.bestScore, score),
    bestTimeSec:
      outcome === "win" && timeSec !== undefined
        ? prev.bestTimeSec === undefined
          ? timeSec
          : Math.min(prev.bestTimeSec, timeSec)
        : prev.bestTimeSec,
    lastPlayedAt: Date.now(),
  }));
}

export async function toggleFavoriteGame(gameId: GameId): Promise<boolean> {
  const updated = await updateGameSave(gameId, (prev) => ({
    ...prev,
    favorite: !prev.favorite,
  }));
  return updated.favorite;
}

export async function markGamePlayed(gameId: GameId): Promise<void> {
  await updateGameSave(gameId, (prev) => ({
    ...prev,
    lastPlayedAt: Date.now(),
  }));
}
