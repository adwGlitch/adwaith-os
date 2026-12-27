export type Direction2048 = "up" | "down" | "left" | "right";
export type Board2048 = number[]; // length 16

export interface State2048 {
  board: Board2048;
  score: number;
  status: "playing" | "won" | "lost";
  keepPlaying: boolean;
}

export function spawnRandomTile(board: Board2048, rng = Math.random): Board2048 {
  const empty: number[] = [];
  for (let i = 0; i < 16; i++) if (board[i] === 0) empty.push(i);
  if (empty.length === 0) return board;
  const idx = empty[Math.floor(rng() * empty.length)];
  const next = [...board];
  next[idx] = rng() < 0.9 ? 2 : 4;
  return next;
}

export function createGame2048(rng = Math.random): State2048 {
  let board = Array(16).fill(0) as number[];
  board = spawnRandomTile(board, rng);
  board = spawnRandomTile(board, rng);
  return { board, score: 0, status: "playing", keepPlaying: false };
}

/** Slides and merges a single 4-element line toward index 0; each tile merges at most once. */
export function mergeLine(line: number[]): { line: number[]; gained: number; changed: boolean } {
  const nonZero = line.filter((x) => x !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < nonZero.length; i++) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const merged = nonZero[i] * 2;
      out.push(merged);
      gained += merged;
      i++;
    } else {
      out.push(nonZero[i]);
    }
  }
  while (out.length < 4) out.push(0);
  const changed = out.some((v, idx) => v !== line[idx]);
  return { line: out, gained, changed };
}

export function canMove2048(board: Board2048): boolean {
  for (let i = 0; i < 16; i++) {
    if (board[i] === 0) return true;
    const x = i % 4;
    const y = Math.floor(i / 4);
    if (x < 3 && board[i] === board[i + 1]) return true;
    if (y < 3 && board[i] === board[i + 4]) return true;
  }
  return false;
}

export function move2048(state: State2048, dir: Direction2048, rng = Math.random): State2048 {
  if (state.status === "lost") return state;
  const next = [...state.board];
  let gained = 0;
  let changed = false;

  const getLine = (i: number): number[] => {
    if (dir === "left") return [0, 1, 2, 3].map((c) => next[i * 4 + c]);
    if (dir === "right") return [3, 2, 1, 0].map((c) => next[i * 4 + c]);
    if (dir === "up") return [0, 1, 2, 3].map((r) => next[r * 4 + i]);
    return [3, 2, 1, 0].map((r) => next[r * 4 + i]);
  };

  const setLine = (i: number, line: number[]) => {
    if (dir === "left") [0, 1, 2, 3].forEach((c, k) => (next[i * 4 + c] = line[k]));
    else if (dir === "right") [3, 2, 1, 0].forEach((c, k) => (next[i * 4 + c] = line[k]));
    else if (dir === "up") [0, 1, 2, 3].forEach((r, k) => (next[r * 4 + i] = line[k]));
    else [3, 2, 1, 0].forEach((r, k) => (next[r * 4 + i] = line[k]));
  };

  for (let i = 0; i < 4; i++) {
    const res = mergeLine(getLine(i));
    if (res.changed) changed = true;
    gained += res.gained;
    setLine(i, res.line);
  }

  if (!changed) return state;
  const withTile = spawnRandomTile(next, rng);
  const score = state.score + gained;
  const reached2048 = !state.keepPlaying && withTile.some((v) => v >= 2048);
  const status = reached2048 ? "won" : canMove2048(withTile) ? "playing" : "lost";
  return { ...state, board: withTile, score, status };
}
