import type { Game } from "../game/types";
import Board from "./Board";

export default function AdminBoards({
  players,
  names,
}: {
  players: Game["players"];
  names: [string, string];
}) {
  return players.map((player, index) => (
    <section
      className="admin-player-maps"
      key={index}
      aria-label={`Mapas de ${names[index] || player.name}`}
    >
      <h3>
        JOGADOR 0{index + 1} · {names[index] || player.name}
      </h3>
      <div className="boards">
        <Board
          board={player.board}
          title={`Navios de ${names[index] || player.name}`}
          subtitle="DEFESA / TODOS OS NAVIOS VISÍVEIS"
          reveal
          accent={index === 0 ? "lime" : "pink"}
        />
        <Board
          board={players[index === 0 ? 1 : 0].board}
          title={`Disparos de ${names[index] || player.name} contra ${names[index === 0 ? 1 : 0] || players[index === 0 ? 1 : 0].name}`}
          kind="radar"
          subtitle="ATAQUE / DISPAROS NO ADVERSÁRIO"
          reveal={false}
        />
      </div>
    </section>
  ));
}
