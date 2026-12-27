export type Suit = "S" | "H" | "D" | "C";

export interface Card {
  id: string;
  suit: Suit;
  rank: number; // 1 (A) .. 13 (K)
  faceUp: boolean;
}

export interface SolitaireState {
  stock: Card[];
  waste: Card[];
  foundations: [Card[], Card[], Card[], Card[]]; // S, H, D, C
  tableau: [Card[], Card[], Card[], Card[], Card[], Card[], Card[]];
  drawCount: 1 | 3;
  moves: number;
  score: number;
  won: boolean;
}

export const SUITS: Suit[] = ["S", "H", "D", "C"];
export const SUIT_SYMBOL: Record<Suit, string> = { S: "♠", H: "♥", D: "♦", C: "♣" };
export const isRed = (s: Suit) => s === "H" || s === "D";
export const rankLabel = (r: number) =>
  r === 1 ? "A" : r === 11 ? "J" : r === 12 ? "Q" : r === 13 ? "K" : String(r);

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (let rank = 1; rank <= 13; rank++) {
      deck.push({ id: `${suit}${rank}`, suit, rank, faceUp: false });
    }
  }
  return deck;
}

export function shuffleDeck(deck: Card[], rng = Math.random): Card[] {
  const arr = [...deck];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function dealSolitaire(drawCount: 1 | 3 = 1, rng = Math.random): SolitaireState {
  const deck = shuffleDeck(createDeck(), rng);
  const tableau: SolitaireState["tableau"] = [[], [], [], [], [], [], []];
  let idx = 0;
  for (let col = 0; col < 7; col++) {
    for (let row = 0; row <= col; row++) {
      const card = { ...deck[idx++], faceUp: row === col };
      tableau[col].push(card);
    }
  }
  const stock = deck.slice(idx).map((c) => ({ ...c, faceUp: false }));
  return {
    stock,
    waste: [],
    foundations: [[], [], [], []],
    tableau,
    drawCount,
    moves: 0,
    score: 0,
    won: false,
  };
}

export function cloneSolitaire(s: SolitaireState): SolitaireState {
  return {
    ...s,
    stock: s.stock.map((c) => ({ ...c })),
    waste: s.waste.map((c) => ({ ...c })),
    foundations: s.foundations.map((f) => f.map((c) => ({ ...c }))) as SolitaireState["foundations"],
    tableau: s.tableau.map((t) => t.map((c) => ({ ...c }))) as SolitaireState["tableau"],
  };
}

export function canMoveToFoundation(card: Card, pile: Card[]): boolean {
  if (pile.length === 0) return card.rank === 1;
  const top = pile[pile.length - 1];
  return top.suit === card.suit && card.rank === top.rank + 1;
}

export function canMoveToTableau(card: Card, pile: Card[]): boolean {
  if (pile.length === 0) return card.rank === 13;
  const top = pile[pile.length - 1];
  return top.faceUp && isRed(top.suit) !== isRed(card.suit) && card.rank === top.rank - 1;
}

export function drawFromStock(state: SolitaireState): SolitaireState {
  const s = cloneSolitaire(state);
  if (s.stock.length === 0) {
    if (s.waste.length === 0) return state;
    s.stock = s.waste.reverse().map((c) => ({ ...c, faceUp: false }));
    s.waste = [];
    s.moves += 1;
    return s;
  }
  const n = Math.min(s.drawCount, s.stock.length);
  for (let i = 0; i < n; i++) {
    const c = s.stock.pop()!;
    c.faceUp = true;
    s.waste.push(c);
  }
  s.moves += 1;
  return s;
}

export function isSolitaireWon(s: SolitaireState): boolean {
  return s.foundations.every((f) => f.length === 13);
}

export type SolitaireSource =
  | { zone: "waste" }
  | { zone: "tableau"; col: number; cardIndex: number }
  | { zone: "foundation"; index: number };

export function moveCards(
  state: SolitaireState,
  source: SolitaireSource,
  dest: { zone: "tableau"; col: number } | { zone: "foundation"; index: number },
): SolitaireState | null {
  const s = cloneSolitaire(state);
  let moving: Card[] = [];

  if (source.zone === "waste") {
    const top = s.waste[s.waste.length - 1];
    if (!top) return null;
    moving = [top];
  } else if (source.zone === "foundation") {
    const pile = s.foundations[source.index];
    const top = pile[pile.length - 1];
    if (!top) return null;
    moving = [top];
  } else {
    const col = s.tableau[source.col];
    if (source.cardIndex < 0 || source.cardIndex >= col.length) return null;
    if (!col[source.cardIndex].faceUp) return null;
    moving = col.slice(source.cardIndex);
  }

  if (dest.zone === "foundation") {
    if (moving.length !== 1) return null;
    const fPile = s.foundations[dest.index];
    if (!canMoveToFoundation(moving[0], fPile)) return null;
    if (SUITS[dest.index] !== moving[0].suit) return null;
    fPile.push(moving[0]);
    s.score += 10;
  } else {
    if (source.zone === "tableau" && source.col === dest.col) return null;
    const tPile = s.tableau[dest.col];
    if (!canMoveToTableau(moving[0], tPile)) return null;
    tPile.push(...moving);
    if (source.zone === "waste") s.score += 5;
  }

  // Remove from source
  if (source.zone === "waste") s.waste.pop();
  else if (source.zone === "foundation") s.foundations[source.index].pop();
  else {
    const col = s.tableau[source.col];
    col.splice(source.cardIndex);
    if (col.length > 0 && !col[col.length - 1].faceUp) {
      col[col.length - 1].faceUp = true;
      s.score += 5;
    }
  }

  s.moves += 1;
  s.won = isSolitaireWon(s);
  return s;
}
