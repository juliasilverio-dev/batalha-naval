import { countSunkShips, FLEET, otherPlayer } from "../game/game";
import type { Game, PlayerIndex } from "../game/types";

export default function PlayerStats({ game }: { game: Game }) {
  const finished = game.status === "won" || game.status === "ended";
  const playerIndexes: PlayerIndex[] = finished ? [0, 1] : [game.currentPlayer];

  return (
    <div className="stats-panels">
      {playerIndexes.map((playerIndex) => {
        const player = game.players[playerIndex];
        const enemy = game.players[otherPlayer(playerIndex)];
        const shots = game.history.filter((shot) => shot.player === playerIndex);
        const hits = shots.filter((shot) => shot.result !== "water").length;
        const accuracy = shots.length
          ? Math.round((hits / shots.length) * 100)
          : 0;

        return (
          <section
            className="stats-panel"
            aria-label={`Desempenho de ${player.name}`}
            key={playerIndex}
          >
            <h2>Desempenho de {player.name}</h2>
            <div className="stats">
              <div>
                <strong>{shots.length}</strong>
                <span>Disparos</span>
              </div>
              <div>
                <strong>{accuracy}%</strong>
                <span>Acertos (%)</span>
              </div>
              <div>
                <strong>
                  {countSunkShips(enemy.board)}/{FLEET.length}
                </strong>
                <span>Afundados</span>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
