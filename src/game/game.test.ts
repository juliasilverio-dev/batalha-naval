import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BOARD_SIZE,
  canPlaceShip,
  coordinate,
  countSunkShips,
  createEmptyBoard,
  createGame,
  createRandomBoard,
  endGame,
  FLEET,
  fireShot,
  isShipSunk,
  remainingShipCells,
} from "./game";
import type { Board, Game } from "./types";

function fixedBoard(): Board {
  const board = createEmptyBoard();
  FLEET.forEach((ship, row) => {
    for (let column = 0; column < ship.size; column++) {
      board[row][column].shipId = ship.id;
    }
  });
  return board;
}

function playingGame(): Game {
  const game = createGame(["Ana", "Bia"]);
  game.status = "playing";
  game.players[0].board = fixedBoard();
  game.players[1].board = fixedBoard();
  return game;
}

test("matriz 10 × 10: cada linha e célula é independente", () => {
  const board = createEmptyBoard();
  assert.equal(board.length, BOARD_SIZE);
  assert.ok(board.every((row) => row.length === BOARD_SIZE));
  board[0][0].shot = true;
  assert.equal(board[0][1].shot, false);
  assert.equal(board[1][0].shot, false);
});

test("posicionamento rejeita sobreposição e saída dos limites", () => {
  const board = createEmptyBoard();
  assert.equal(canPlaceShip(board, 0, 6, 4, true), true);
  assert.equal(canPlaceShip(board, 0, 7, 4, true), false);
  assert.equal(canPlaceShip(board, 7, 0, 4, false), false);
  assert.equal(canPlaceShip(board, -1, 0, 4, false), false);
  board[0][0].shipId = 1;
  assert.equal(canPlaceShip(board, 0, 0, 2, true), false);
});

test("100 sorteios mantêm os cinco navios retos, contínuos e sem sobreposição", () => {
  for (let sample = 0; sample < 100; sample++) {
    const board = createRandomBoard();
    assert.equal(remainingShipCells(board), 14);
    assert.equal(board.flat().filter((cell) => cell.shot).length, 0);
    for (const ship of FLEET) {
      const positions: { row: number; column: number }[] = [];
      board.forEach((line, row) =>
        line.forEach((cell, column) => {
          if (cell.shipId === ship.id) positions.push({ row, column });
        }),
      );
      assert.equal(positions.length, ship.size);
      const horizontal = positions.every(
        (position) => position.row === positions[0].row,
      );
      const vertical = positions.every(
        (position) => position.column === positions[0].column,
      );
      assert.ok(horizontal || vertical);
      const axis = positions
        .map((position) => (horizontal ? position.column : position.row))
        .sort((a, b) => a - b);
      assert.equal(axis.at(-1)! - axis[0] + 1, ship.size);
    }
  }
});

test("nomes são normalizados e há valores padrão", () => {
  const game = createGame(["  Ana  ", "   "]);
  assert.equal(game.players[0].name, "Ana");
  assert.equal(game.players[1].name, "Jogador 2");
  assert.equal(game.status, "ready");
  assert.equal(game.winner, null);
  assert.notEqual(game.players[0].board, game.players[1].board);
});

test("disparo acerta somente o adversário, alterna a vez e preserva o estado anterior", () => {
  const game = playingGame();
  const before = JSON.stringify(game);
  const next = fireShot(game, 0, 0);
  assert.equal(JSON.stringify(game), before);
  assert.equal(next.players[1].board[0][0].shot, true);
  assert.equal(next.players[0].board[0][0].shot, false);
  assert.equal(next.currentPlayer, 1);
  assert.equal(next.history[0].result, "hit");
  assert.equal(remainingShipCells(next.players[1].board), 13);
});

test("água também alterna a vez e registra a coordenada", () => {
  const game = fireShot(playingGame(), 9, 9);
  assert.equal(game.currentPlayer, 1);
  assert.equal(game.history[0].result, "water");
  assert.equal(game.history[0].shipName, null);
  assert.equal(coordinate(9, 9), "J10");
  assert.equal(remainingShipCells(game.players[1].board), 14);
});

test("tiro repetido no mesmo adversário não altera o turno nem o histórico", () => {
  let game = fireShot(playingGame(), 0, 0);
  game = fireShot(game, 9, 9);
  assert.equal(game.currentPlayer, 0);
  assert.equal(fireShot(game, 0, 0), game);
  assert.equal(game.history.length, 2);
});

test("coordenadas inválidas são rejeitadas", () => {
  const game = playingGame();
  for (const [row, column] of [
    [-1, 0],
    [10, 0],
    [0, 10],
    [0, -1],
    [0.5, 0],
  ]) {
    assert.equal(fireShot(game, row, column), game);
  }
});

test("um navio só afunda depois de receber tiros em todas as suas casas", () => {
  let game = fireShot(playingGame(), 3, 0);
  assert.equal(isShipSunk(game.players[1].board, 4), false);
  game = fireShot(game, 9, 9);
  game = fireShot(game, 3, 1);
  assert.equal(game.history.at(-1)?.result, "sunk");
  assert.equal(game.history.at(-1)?.shipName, "Fragata 1");
  assert.equal(countSunkShips(game.players[1].board), 1);
  assert.equal(isShipSunk(game.players[1].board, 99), false);
});

test("uma partida completa termina após afundar a frota e bloqueia novos disparos", () => {
  let game = playingGame();
  const targets = FLEET.flatMap((ship, row) =>
    Array.from({ length: ship.size }, (_, column) => ({ row, column })),
  );
  targets.forEach((target, index) => {
    game = fireShot(game, target.row, target.column);
    if (index < targets.length - 1) {
      assert.equal(game.status, "playing");
      // As linhas 8 e 9 estão vazias nessa frota de teste.
      game = fireShot(game, 9 - Math.floor(index / 10), index % 10);
    }
  });
  assert.equal(game.status, "won");
  assert.equal(game.winner, 0);
  assert.equal(countSunkShips(game.players[1].board), 5);
  assert.equal(game.history.length, 27);
  assert.equal(fireShot(game, 9, 8), game);
  assert.equal(endGame(game), game);
});

test("administrador encerra sem vencedor e não modifica os mapas", () => {
  const game = fireShot(playingGame(), 0, 0);
  const next = endGame(game);
  assert.equal(game.status, "playing");
  assert.equal(next.status, "ended");
  assert.equal(next.winner, null);
  assert.equal(next.players, game.players);
  assert.equal(fireShot(next, 1, 0), next);
});

test("não é possível disparar antes de começar", () => {
  const game = createGame(["Ana", "Bia"]);
  assert.equal(fireShot(game, 0, 0), game);
  assert.equal(endGame(game), game);
});
