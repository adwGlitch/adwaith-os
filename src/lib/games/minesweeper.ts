export type Difficulty = "beginner" | "intermediate" | "expert";

export const DIFFICULTIES: Record<Difficulty, { label: string; cols: number; rows: number; mines: number }> = {
  beginner: { label: "Beginner (9×9, 10)", cols: 9, rows: 9, mines: 10 },
  intermediate: { label: "Intermediate (16×16, 40)", cols: 16, rows: 16, mines: 40 },
  expert: { label: "Expert (30×16, 99)", cols: 30, rows: 16, mines: 99 },
};

export interface MineCell {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adj: number;
}

export interface MinesweeperState {
  difficulty: Difficulty;
  cols: number;
  rows: number;
  mines: number;
  cells: MineCell[];
  started: boolean;
  status: "playing" | "won" | "lost";
  flags: number;
  revealedCount: number;
}

export function createEmptyBoard(difficulty: Difficulty): MinesweeperState {
  const { cols, rows, mines } = DIFFICULTIES[difficulty];
  return {
    difficulty,
    cols,
    rows,
    mines,
    cells: Array.from({ length: cols * rows }, () => ({
      mine: false,
      revealed: false,
      flagged: false,
      adj: 0,
    })),
    started: false,
    status: "playing",
    flags: 0,
    revealedCount: 0,
  };
}

function neighbors(idx: number, cols: number, rows: number): number[] {
  const x = idx % cols;
  const y = Math.floor(idx / cols);
  const out: number[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && nx < cols && ny >= 0 && ny < rows) out.push(ny * cols + nx);
    }
  }
  return out;
}

export function placeMines(
  state: MinesweeperState,
  safeIndex: number,
  rng = Math.random,
): MinesweeperState {
  const cells = state.cells.map((c) => ({ ...c }));
  const forbidden = new Set([safeIndex, ...neighbors(safeIndex, state.cols, state.rows)]);
  const pool: number[] = [];
  for (let i = 0; i < cells.length; i++) {
    if (!forbidden.has(i)) pool.push(i);
  }
  // Fisher-Yates pick
  const count = Math.min(state.mines, pool.length);
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(rng() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
    cells[pool[i]].mine = true;
  }
  for (let i = 0; i < cells.length; i++) {
    if (!cells[i].mine) {
      cells[i].adj = neighbors(i, state.cols, state.rows).reduce((a, n) => a + (cells[n].mine ? 1 : 0), 0);
    }
  }
  return { ...state, cells, started: true };
}

export function revealCell(
  input: MinesweeperState,
  index: number,
  rng = Math.random,
): MinesweeperState {
  if (input.status !== "playing") return input;
  const cell0 = input.cells[index];
  if (!cell0 || cell0.revealed || cell0.flagged) return input;

  const base = input.started ? input : placeMines(input, index, rng);
  const cells = base.cells.map((c) => ({ ...c }));

  if (cells[index].mine) {
    cells.forEach((c) => {
      if (c.mine) c.revealed = true;
    });
    return { ...base, cells, status: "lost" };
  }

  let revealedCount = base.revealedCount;
  const stack = [index];
  while (stack.length > 0) {
    const cur = stack.pop()!;
    const c = cells[cur];
    if (c.revealed || c.flagged || c.mine) continue;
    c.revealed = true;
    revealedCount++;
    if (c.adj === 0) {
      for (const n of neighbors(cur, base.cols, base.rows)) {
        if (!cells[n].revealed && !cells[n].flagged) stack.push(n);
      }
    }
  }

  const totalSafe = base.cols * base.rows - base.mines;
  const status = revealedCount >= totalSafe ? "won" : "playing";
  return { ...base, cells, revealedCount, status };
}

export function toggleFlag(state: MinesweeperState, index: number): MinesweeperState {
  if (state.status !== "playing") return state;
  const c = state.cells[index];
  if (!c || c.revealed) return state;
  const cells = state.cells.map((x, i) => (i === index ? { ...x, flagged: !x.flagged } : x));
  const flags = state.flags + (c.flagged ? -1 : 1);
  return { ...state, cells, flags };
}
