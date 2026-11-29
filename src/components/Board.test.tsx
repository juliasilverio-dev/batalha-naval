import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import Board from "./Board";
import AdminBoards from "./AdminBoards";
import { createGame, createRandomBoard } from "../game/game";

test("administrador vê frota e radar de cada jogador, sem permitir disparos", () => {
  const game = createGame(["Ana", "Bia"]);
  const html = renderToStaticMarkup(
    <AdminBoards players={game.players} names={["Ana", "Bia"]} />,
  );
  assert.equal((html.match(/class="board-window /g) ?? []).length, 4);
  assert.equal((html.match(/disabled=""/g) ?? []).length, 400);
  assert.equal((html.match(/class="cell ship"/g) ?? []).length, 28);
  assert.ok(html.includes('aria-label="Mapas de Ana"'));
  assert.ok(html.includes('aria-label="Mapas de Bia"'));
});

test("radar oculta a frota adversária, inclusive nos rótulos acessíveis", () => {
  const html = renderToStaticMarkup(
    <Board
      board={createRandomBoard()}
      title="Radar inimigo"
      subtitle="Adversário"
      reveal={false}
      canShoot
    />,
  );
  assert.equal((html.match(/class="cell empty"/g) ?? []).length, 100);
  assert.equal(html.includes(": navio"), false);
  assert.equal(html.includes('disabled=""'), false);
});

test("visão revelada mostra as 14 casas de navio e bloqueia todos os disparos", () => {
  const html = renderToStaticMarkup(
    <Board
      board={createRandomBoard()}
      title="Administrador"
      subtitle="Mapa completo"
      reveal
    />,
  );
  assert.equal((html.match(/class="cell ship"/g) ?? []).length, 14);
  assert.equal((html.match(/disabled=""/g) ?? []).length, 100);
});

test("um tiro na água fica visível e desabilitado no radar", () => {
  const board = createRandomBoard();
  const row = board.findIndex((line) =>
    line.some((cell) => cell.shipId === null),
  );
  const column = board[row].findIndex((cell) => cell.shipId === null);
  board[row][column].shot = true;
  const html = renderToStaticMarkup(
    <Board
      board={board}
      title="Radar"
      subtitle="Alvo"
      reveal={false}
      canShoot
    />,
  );
  assert.equal((html.match(/class="cell water"/g) ?? []).length, 1);
  assert.equal((html.match(/disabled=""/g) ?? []).length, 1);
  assert.equal((html.match(/class="cell empty"/g) ?? []).length, 99);
});

test("radar revelado continua identificado como ataque e bloqueia os tiros", () => {
  const html = renderToStaticMarkup(
    <Board
      board={createRandomBoard()}
      title="Radar adversário"
      subtitle="Fim da partida"
      kind="radar"
      reveal
    />,
  );
  assert.ok(html.includes("ATAQUE"));
  assert.equal(html.includes("DEFESA"), false);
  assert.equal((html.match(/class="cell ship"/g) ?? []).length, 14);
  assert.equal((html.match(/disabled=""/g) ?? []).length, 100);
});
