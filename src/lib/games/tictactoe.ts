export type Mark = "X" | "O" | null;
export type TttBoard = Mark[];

export const WIN_LINES: number[][] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export function checkWinner(board: TttBoard): { winner: "X" | "O" | "draw" | null; line: number[] | null } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((c) => c !== null)) return { winner: "draw", line: null };
  return { winner: null, line: null };
}

function minimax(board: TttBoard, isMax: boolean, ai: "X" | "O", human: "X" | "O", depth: number): number {
  const { winner } = checkWinner(board);
  if (winner === ai) return 10 - depth;
  if (winner === human) return depth - 10;
  if (winner === "draw") return 0;

  let best = isMax ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (board[i] !== null) continue;
    board[i] = isMax ? ai : human;
    const score = minimax(board, !isMax, ai, human, depth + 1);
    board[i] = null;
    best = isMax ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

export function bestMove(board: TttBoard, ai: "X" | "O"): number {
  const human: "X" | "O" = ai === "X" ? "O" : "X";
  let bestScore = -Infinity;
  let move = -1;
  const copy = [...board];
  for (let i = 0; i < 9; i++) {
    if (copy[i] !== null) continue;
    copy[i] = ai;
    const score = minimax(copy, false, ai, human, 0);
    copy[i] = null;
    if (score > bestScore) {
      bestScore = score;
      move = i;
    }
  }
  return move;
}
