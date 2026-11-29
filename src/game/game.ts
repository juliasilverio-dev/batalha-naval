import type { Board, Game, PlayerIndex, Ship, Shot } from "./types";

export const BOARD_SIZE = 10;
export const LETTERS = "ABCDEFGHIJ";

// O enunciado define 4 casas para o porta-aviões.
// Convenção do projeto: destróieres com 3 e fragatas com 2 casas.
export const FLEET: Ship[] = [
  { id: 1, name: "Porta-aviões", size: 4 },
  { id: 2, name: "Destróier 1", size: 3 },
  { id: 3, name: "Destróier 2", size: 3 },
  { id: 4, name: "Fragata 1", size: 2 },
  { id: 5, name: "Fragata 2", size: 2 },
];

export const TOTAL_SHIP_CELLS = FLEET.reduce(
  (total, ship) => total + ship.size,
  0,
);

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => ({ shipId: null, shot: false })),
  );
}

export function canPlaceShip(
  board: Board,
  row: number,
  column: number,
  size: number,
  horizontal: boolean,
): boolean {
  for (let offset = 0; offset < size; offset++) {
    const nextRow = row + (horizontal ? 0 : offset);
    const nextColumn = column + (horizontal ? offset : 0);
    if (
      !board[nextRow]?.[nextColumn] ||
      board[nextRow][nextColumn].shipId !== null
    ) {
      return false;
    }
  }
  return true;
}

export function createRandomBoard(): Board {
  const board = createEmptyBoard();

  for (const ship of FLEET) {
    const positions: { row: number; column: number; horizontal: boolean }[] =
      [];

    // Lista todas as posições válidas; assim não há tentativas aleatórias infinitas.
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let column = 0; column < BOARD_SIZE; column++) {
        for (const horizontal of [true, false]) {
          if (canPlaceShip(board, row, column, ship.size, horizontal)) {
            positions.push({ row, column, horizontal });
          }
        }
      }
    }

    const position = positions[Math.floor(Math.random() * positions.length)];
    for (let offset = 0; offset < ship.size; offset++) {
      const row = position.row + (position.horizontal ? 0 : offset);
      const column = position.column + (position.horizontal ? offset : 0);
      board[row][column].shipId = ship.id;
    }
  }

  return board;
}

export function createGame(names: [string, string]): Game {
  return {
    players: [
      { name: names[0].trim() || "Jogador 1", board: createRandomBoard() },
      { name: names[1].trim() || "Jogador 2", board: createRandomBoard() },
    ],
    currentPlayer: 0,
    status: "ready",
    winner: null,
    history: [],
  };
}

export function otherPlayer(player: PlayerIndex): PlayerIndex {
  return player === 0 ? 1 : 0;
}

export function isShipSunk(board: Board, shipId: number): boolean {
  const cells = board.flat().filter((cell) => cell.shipId === shipId);
  return cells.length > 0 && cells.every((cell) => cell.shot);
}

export function countSunkShips(board: Board): number {
  return FLEET.filter((ship) => isShipSunk(board, ship.id)).length;
}

export function remainingShipCells(board: Board): number {
  return board.flat().filter((cell) => cell.shipId !== null && !cell.shot)
    .length;
}

export function fireShot(game: Game, row: number, column: number): Game {
  if (game.status !== "playing") return game;

  const opponent = otherPlayer(game.currentPlayer);
  const target = game.players[opponent].board[row]?.[column];
  if (!target || target.shot) return game;

  // Copia a matriz e suas células para não modificar o estado anterior do React.
  const board = game.players[opponent].board.map((line) =>
    line.map((cell) => ({ ...cell })),
  );
  board[row][column].shot = true;

  let result: Shot["result"] = "water";
  if (target.shipId !== null) {
    result = isShipSunk(board, target.shipId) ? "sunk" : "hit";
  }

  const shot: Shot = {
    player: game.currentPlayer,
    row,
    column,
    result,
    shipName: FLEET.find((ship) => ship.id === target.shipId)?.name ?? null,
  };
  const players: Game["players"] = [
    { ...game.players[0] },
    { ...game.players[1] },
  ];
  players[opponent].board = board;
  const won = remainingShipCells(board) === 0;

  return {
    ...game,
    players,
    history: [...game.history, shot],
    currentPlayer: won ? game.currentPlayer : opponent,
    status: won ? "won" : "playing",
    winner: won ? game.currentPlayer : null,
  };
}

export function endGame(game: Game): Game {
  if (game.status !== "playing") return game;
  return { ...game, status: "ended" };
}

export function coordinate(row: number, column: number): string {
  return `${LETTERS[row]}${column + 1}`;
}
