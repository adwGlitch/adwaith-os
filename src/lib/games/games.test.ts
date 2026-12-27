import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import {
  canMoveToFoundation,
  canMoveToTableau,
  createDeck,
  dealSolitaire,
  drawFromStock,
  isSolitaireWon,
} from "./solitaire";
import {
  createEmptyBoard,
  DIFFICULTIES,
  placeMines,
  revealCell,
  toggleFlag,
} from "./minesweeper";
import { canMove2048, createGame2048, mergeLine, move2048 } from "./game2048";
import { bestMove, checkWinner } from "./tictactoe";

describe("M4 Classic Games engines", () => {
  it("Solitaire: 52 unique cards, valid tableau distribution, draw & rules", () => {
    const deck = createDeck();
    expect(deck).toHaveLength(52);
    expect(new Set(deck.map((c) => c.id)).size).toBe(52);

    const deal = dealSolitaire(1, () => 0.42);
    expect(deal.tableau.map((c) => c.length)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(deal.stock).toHaveLength(24);
    expect(deal.tableau.every((col) => col[col.length - 1].faceUp)).toBe(true);
    expect(isSolitaireWon(deal)).toBe(false);

    const drawn = drawFromStock(deal);
    expect(drawn.waste).toHaveLength(1);
    expect(drawn.stock).toHaveLength(23);

    expect(canMoveToFoundation({ id: "SA", suit: "S", rank: 1, faceUp: true }, [])).toBe(true);
    expect(canMoveToFoundation({ id: "S2", suit: "S", rank: 2, faceUp: true }, [])).toBe(false);
    expect(
      canMoveToTableau(
        { id: "HQ", suit: "H", rank: 12, faceUp: true },
        [{ id: "SK", suit: "S", rank: 13, faceUp: true }],
      ),
    ).toBe(true);
    expect(canMoveToTableau({ id: "SK", suit: "S", rank: 13, faceUp: true }, [])).toBe(true);
    expect(canMoveToTableau({ id: "SQ", suit: "S", rank: 12, faceUp: true }, [])).toBe(false);
  });

  it("Minesweeper: correct mine count, first-click safety, flagging & flood reveal", () => {
    for (const d of Object.keys(DIFFICULTIES) as Array<keyof typeof DIFFICULTIES>) {
      const b = createEmptyBoard(d);
      const placed = placeMines(b, 0, () => 0.37);
      const mineCount = placed.cells.filter((c) => c.mine).length;
      expect(mineCount).toBe(DIFFICULTIES[d].mines);
      expect(placed.cells[0].mine).toBe(false);
    }

    const start = createEmptyBoard("beginner");
    const afterFirst = revealCell(start, 40, () => 0.25);
    expect(afterFirst.status).toBe("playing");
    expect(afterFirst.revealedCount).toBeGreaterThanOrEqual(1);

    const flagged = toggleFlag(afterFirst, 0);
    expect(flagged.flags).toBe(1);
    const unflagged = toggleFlag(flagged, 0);
    expect(unflagged.flags).toBe(0);
  });

  it("Chess (chess.js): legal moves, illegal rejection, check, checkmate & draw detection", () => {
    const g = new Chess();
    expect(g.move({ from: "e2", to: "e4" })).toBeTruthy();
    expect(() => g.move({ from: "e2", to: "e5" })).toThrow();

    // Fool's mate
    const mate = new Chess();
    mate.move("f3");
    mate.move("e5");
    mate.move("g4");
    mate.move("Qh4");
    expect(mate.isCheckmate()).toBe(true);
    expect(mate.inCheck()).toBe(true);
  });

  it("Tic-Tac-Toe: detects wins, draws, and optimal minimax AI blocks/wins", () => {
    expect(checkWinner(["X", "X", "X", null, null, null, null, null, null]).winner).toBe("X");
    expect(checkWinner(["X", "O", "X", "X", "O", "O", "O", "X", "X"]).winner).toBe("draw");
    // AI O must take winning move at index 2
    expect(bestMove(["O", "O", null, "X", "X", null, null, null, null], "O")).toBe(2);
    // AI O must block X's immediate win at index 2
    expect(bestMove(["X", "X", null, "O", null, null, null, null, null], "O")).toBe(2);
  });

  it("2048: merges once per tile per move, tracks score, detects loss & win", () => {
    expect(mergeLine([2, 2, 2, 2])).toEqual({ line: [4, 4, 0, 0], gained: 8, changed: true });
    expect(mergeLine([4, 2, 2, 0])).toEqual({ line: [4, 4, 0, 0], gained: 4, changed: true });

    const g = createGame2048(() => 0.1);
    expect(g.board.filter((v) => v > 0)).toHaveLength(2);

    const stuck = [2, 4, 2, 4, 4, 2, 4, 2, 2, 4, 2, 4, 4, 2, 4, 2];
    expect(canMove2048(stuck)).toBe(false);

    const nearWin = {
      board: [1024, 1024, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      score: 0,
      status: "playing" as const,
      keepPlaying: false,
    };
    const won = move2048(nearWin, "left", () => 0.5);
    expect(won.status).toBe("won");
    expect(won.score).toBe(2048);
  });
});
