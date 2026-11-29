import {
  BOARD_SIZE,
  coordinate,
  LETTERS,
  FLEET,
  isShipSunk,
} from "../game/game";
import type { Board as BoardData } from "../game/types";
import Icon from "./Icon";

interface BoardProps {
  board: BoardData;
  title: string;
  subtitle: string;
  reveal: boolean;
  kind?: "fleet" | "radar";
  canShoot?: boolean;
  accent?: "lime" | "pink";
  onShoot?: (row: number, column: number) => void;
}

export default function Board({
  board,
  title,
  subtitle,
  reveal,
  kind = "fleet",
  canShoot = false,
  accent = "lime",
  onShoot,
}: BoardProps) {
  const sunkIds = FLEET.filter((ship) => isShipSunk(board, ship.id)).map(
    (ship) => ship.id,
  );
  const descriptions = {
    empty: "não explorado",
    ship: "navio",
    water: "água",
    hit: "acerto",
    sunk: "navio afundado",
  };
  const symbols = { empty: "", ship: "", water: "•", hit: "×", sunk: "⊗" };
  return (
    <section className={`board-window ${accent}`} aria-label={title}>
      <div className="window-bar">
        <span>
          <Icon name={kind === "fleet" ? "ship" : "target"} size={16} />
          {kind === "fleet" ? "Mapa dos navios" : "Mapa de ataques"}
        </span>
        <span className="board-badge">
          {kind === "fleet" ? "DEFESA" : "ATAQUE"}
        </span>
      </div>
      <div className="board-heading">
        <div>
          <p className="eyebrow">{subtitle}</p>
          <h2>{title}</h2>
        </div>
      </div>
      <div className="board-wrap">
        <div
          className="board-grid"
          role="group"
          aria-label={`Mapa de ${title}`}
        >
          <span className="grid-origin" aria-hidden="true">
            ⌖
          </span>
          {Array.from({ length: BOARD_SIZE }, (_, column) => (
            <span
              className="grid-label"
              aria-hidden="true"
              key={`column-${column}`}
            >
              {column + 1}
            </span>
          ))}
          {board.map((line, row) => (
            <div className="board-row" key={row}>
              <span className="grid-label" aria-hidden="true">
                {LETTERS[row]}
              </span>
              {line.map((cell, column) => {
                const hit = cell.shot && cell.shipId !== null;
                const sunk = hit && sunkIds.includes(cell.shipId!);
                const ship = reveal && cell.shipId !== null;
                const state = sunk
                  ? "sunk"
                  : hit
                    ? "hit"
                    : cell.shot
                      ? "water"
                      : ship
                        ? "ship"
                        : "empty";
                const description = descriptions[state];
                return (
                  <button
                    key={column}
                    type="button"
                    className={`cell ${state}`}
                    disabled={!canShoot || cell.shot}
                    onClick={() => onShoot?.(row, column)}
                    aria-label={`${coordinate(row, column)}: ${description}`}
                    title={`${coordinate(row, column)} · ${description}`}
                  >
                    <span
                      aria-hidden="true"
                      className={ship && !cell.shot ? "ship-core" : undefined}
                    >
                      {symbols[state]}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="board-footer">
        <span className="signal" />{" "}
        {reveal
          ? "Navios e tiros recebidos."
          : canShoot
            ? "Escolha uma coordenada para disparar."
            : "Mapa de consulta · tiros indisponíveis."}
      </div>
    </section>
  );
}
