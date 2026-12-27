export type GameId = "solitaire" | "minesweeper" | "chess" | "snake" | "tictactoe" | "2048";

export interface GameRegistryEntry {
  id: GameId;
  appId: string;
  title: string;
  exe: string;
  category: "Card" | "Puzzle" | "Board" | "Arcade";
  difficulty: "Easy" | "Medium" | "Hard";
  description: string;
  instructions: string[];
  inputs: string;
  icon: string;
  tone: string;
}

export const GAMES_REGISTRY: GameRegistryEntry[] = [
  {
    id: "solitaire",
    appId: "solitaire",
    title: "Solitaire",
    exe: "SOLITAIRE.exe",
    category: "Card",
    difficulty: "Medium",
    description: "Classic Klondike Solitaire with draw-one / draw-three modes, undo, and score tracking.",
    instructions: [
      "Build the four foundations ascending A → K by suit.",
      "Stack tableau columns descending in alternating colors.",
      "Place Kings in empty tableau columns and click stock to draw.",
    ],
    inputs: "Mouse / Touch",
    icon: "layers",
    tone: "#1e5c45",
  },
  {
    id: "minesweeper",
    appId: "minesweeper",
    title: "Minesweeper",
    exe: "MINESWEEPER.exe",
    category: "Puzzle",
    difficulty: "Medium",
    description: "Classic mine-clearing puzzle with Beginner (9×9), Intermediate (16×16), and Expert (30×16) boards.",
    instructions: [
      "First click is always safe and opens an initial area.",
      "Left-click reveals a cell; right-click (or flag mode) toggles a flag.",
      "Numbers indicate how many mines touch that cell.",
    ],
    inputs: "Mouse / Touch",
    icon: "gear",
    tone: "#3b4152",
  },
  {
    id: "chess",
    appId: "chess",
    title: "Chess",
    exe: "CHESS.exe",
    category: "Board",
    difficulty: "Hard",
    description: "Two-player local chess powered by chess.js with full legal move validation, castling, en passant & promotion.",
    instructions: [
      "Select a piece to highlight its legal moves, then click a destination square.",
      "Supports castling, en passant, pawn promotion, undo, and board flip.",
      "Check, checkmate, stalemate, and draw states are detected automatically.",
    ],
    inputs: "Mouse / Touch",
    icon: "chip",
    tone: "#0e2554",
  },
  {
    id: "snake",
    appId: "snake",
    title: "Snake",
    exe: "CHIP_SNAKE.exe",
    category: "Arcade",
    difficulty: "Easy",
    description: "Classic grid-based signal-routing Snake with Arrow/WASD controls, pause, and best score tracking.",
    instructions: [
      "Guide the snake with Arrow keys, WASD, or touch controls.",
      "Collect nodes to grow and increase your score.",
      "Press Space to pause or resume. Avoid walls and your own tail.",
    ],
    inputs: "Keyboard / Touch",
    icon: "game",
    tone: "#144d37",
  },
  {
    id: "tictactoe",
    appId: "tictactoe",
    title: "Tic-Tac-Toe",
    exe: "TICTACTOE.exe",
    category: "Board",
    difficulty: "Easy",
    description: "Play locally with a friend or challenge an optimal minimax computer opponent.",
    instructions: [
      "Choose 2-Player or vs Computer (minimax optimal AI).",
      "Pick X or O and line up three in a row to win.",
    ],
    inputs: "Mouse / Touch",
    icon: "folder",
    tone: "#544296",
  },
  {
    id: "2048",
    appId: "game2048",
    title: "2048",
    exe: "2048.exe",
    category: "Puzzle",
    difficulty: "Medium",
    description: "Slide and merge numbered tiles on a 4×4 grid to reach 2048 and keep going for a high score.",
    instructions: [
      "Use Arrow keys, WASD, or swipe gestures to slide tiles.",
      "Matching tiles merge once per move into their sum.",
      "Use Undo to step back one move.",
    ],
    inputs: "Keyboard / Swipe",
    icon: "rocket",
    tone: "#6b3d00",
  },
];

export const gameById = (id: GameId): GameRegistryEntry | undefined =>
  GAMES_REGISTRY.find((g) => g.id === id);
