export interface Cell {
  shipId: number | null;
  shot: boolean;
}

export type Board = Cell[][];
export type PlayerIndex = 0 | 1;
export type GameStatus = "ready" | "playing" | "won" | "ended";

export interface Ship {
  id: number;
  name: string;
  size: number;
}

export interface Player {
  name: string;
  board: Board;
}

export interface Shot {
  player: PlayerIndex;
  row: number;
  column: number;
  result: "water" | "hit" | "sunk";
  shipName: string | null;
}

export interface Game {
  players: [Player, Player];
  currentPlayer: PlayerIndex;
  status: GameStatus;
  winner: PlayerIndex | null;
  history: Shot[];
}
