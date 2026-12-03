import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  createEmptyBoard,
  createGame,
  endGame,
  FLEET,
  fireShot,
} from "../game/game";
import type { Game } from "../game/types";
import PlayerStats from "./PlayerStats";

function playingGame(): Game {
  const game = createGame(["Ana", "Bia"]);
  game.status = "playing";
  for (const player of game.players) {
    player.board = createEmptyBoard();
    FLEET.forEach((ship, row) => {
      for (let column = 0; column < ship.size; column++) {
        player.board[row][column].shipId = ship.id;
      }
    });
  }
  return game;
}

function renderStats(game: Game) {
  const before = JSON.stringify(game);
  const html = renderToStaticMarkup(<PlayerStats game={game} />);
  assert.equal(
    JSON.stringify(game),
    before,
    "a exibição preserva o estado da partida",
  );
  return Array.from(
    html.matchAll(/<section\b[^>]*>(.*?)<\/section>/g),
    ([, panel]) => ({
      title: panel.match(/<h2>(.*?)<\/h2>/)?.[1],
      values: Array.from(
        panel.matchAll(/<strong>(.*?)<\/strong>/g),
        ([, value]) => value,
      ),
    }),
  );
}

for (const currentPlayer of [0, 1] as const) {
  const name = currentPlayer === 0 ? "Ana" : "Bia";

  test(`durante a vez de ${name}, apenas seu desempenho aparece`, () => {
    const game = playingGame();
    game.currentPlayer = currentPlayer;
    assert.deepEqual(renderStats(game), [
      { title: `Desempenho de ${name}`, values: ["0", "0%", "0/5"] },
    ]);
  });

  test(`encerramento sem disparos na vez de ${name} mostra os dois jogadores com zeros`, () => {
    const game = playingGame();
    game.currentPlayer = currentPlayer;
    assert.deepEqual(renderStats(endGame(game)), [
      { title: "Desempenho de Ana", values: ["0", "0%", "0/5"] },
      { title: "Desempenho de Bia", values: ["0", "0%", "0/5"] },
    ]);
  });

  test(`encerramento na vez de ${name} preserva os resultados distintos dos dois jogadores`, () => {
    let game = playingGame();
    // Ana afunda uma fragata e Bia faz um acerto, gerando desempenhos diferentes.
    game = fireShot(game, 3, 0);
    game = fireShot(game, 0, 0);
    game = fireShot(game, 9, 9);
    game = fireShot(game, 9, 9);
    game = fireShot(game, 3, 1);
    if (currentPlayer === 0) game = fireShot(game, 9, 8);
    assert.equal(game.currentPlayer, currentPlayer);

    const before = JSON.stringify(game);
    const ended = endGame(game);
    assert.equal(JSON.stringify(game), before);
    assert.equal(ended.winner, null);
    assert.equal(ended.currentPlayer, currentPlayer);
    assert.equal(ended.history, game.history);
    assert.equal(ended.players, game.players);
    assert.equal(fireShot(ended, 9, 7), ended);
    assert.deepEqual(renderStats(ended), [
      { title: "Desempenho de Ana", values: ["3", "67%", "1/5"] },
      {
        title: "Desempenho de Bia",
        values:
          currentPlayer === 0 ? ["3", "33%", "0/5"] : ["2", "50%", "0/5"],
      },
    ]);
  });
}

for (const winner of [0, 1] as const) {
  test(`vitória do jogador ${winner + 1} mostra os resultados do vencedor e do adversário`, () => {
    let game = playingGame();
    let misses = 0;
    function miss() {
      game = fireShot(game, 9 - Math.floor(misses / 10), misses % 10);
      misses++;
    }
    if (winner === 1) miss();

    const targets = FLEET.flatMap((ship, row) =>
      Array.from({ length: ship.size }, (_, column) => ({ row, column })),
    );
    targets.forEach(({ row, column }, index) => {
      game = fireShot(game, row, column);
      if (index < targets.length - 1) miss();
    });

    assert.equal(game.status, "won");
    assert.equal(game.winner, winner);
    assert.equal(fireShot(game, 8, 9), game);
    assert.equal(endGame(game), game);
    assert.deepEqual(
      renderStats(game),
      game.players.map((player, index) => ({
        title: `Desempenho de ${player.name}`,
        values:
          index === winner
            ? ["14", "100%", "5/5"]
            : [String(misses), "0%", "0/5"],
      })),
    );
  });
}

test("nomes iguais continuam tendo dois painéis ao encerrar", () => {
  const game = playingGame();
  game.players[1].name = game.players[0].name;
  assert.deepEqual(renderStats(endGame(fireShot(game, 0, 0))), [
    { title: "Desempenho de Ana", values: ["1", "100%", "0/5"] },
    { title: "Desempenho de Ana", values: ["0", "0%", "0/5"] },
  ]);
});

test("nova partida limpa o desempenho e mostra somente o jogador da vez", () => {
  let game = endGame(fireShot(playingGame(), 0, 0));
  assert.equal(renderStats(game).length, 2);
  game = { ...createGame(["Ana", "Bia"]), status: "playing" };
  assert.deepEqual(renderStats(game), [
    { title: "Desempenho de Ana", values: ["0", "0%", "0/5"] },
  ]);
});
