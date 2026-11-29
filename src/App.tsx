import { useState } from "react";
import Board from "./components/Board";
import AdminBoards from "./components/AdminBoards";
import Icon from "./components/Icon";
import Modal from "./components/Modal";
import {
  coordinate,
  countSunkShips,
  createGame,
  endGame,
  FLEET,
  fireShot,
  isShipSunk,
  otherPlayer,
  remainingShipCells,
  TOTAL_SHIP_CELLS,
} from "./game/game";
import type { Game } from "./game/types";

const resultLabels = { water: "Água", hit: "Acertou", sunk: "Afundou" };

export default function App() {
  const [game, setGame] = useState<Game>(() =>
    createGame(["Jogador 1", "Jogador 2"]),
  );
  const [names, setNames] = useState<[string, string]>([
    "Jogador 1",
    "Jogador 2",
  ]);
  const [view, setView] = useState<"player" | "admin">("player");
  const [handoff, setHandoff] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);

  const player = game.players[game.currentPlayer];
  const enemy = game.players[otherPlayer(game.currentPlayer)];
  const ready = game.status === "ready";
  const playing = game.status === "playing";
  const finished = game.status === "won" || game.status === "ended";
  const hidden = handoff && playing && view === "player";
  const shots = game.history.filter(
    (shot) => shot.player === game.currentPlayer,
  );
  const hits = shots.filter((shot) => shot.result !== "water").length;
  const lastShot = game.history.at(-1);
  const remaining = remainingShipCells(player.board);

  function startGame() {
    setGame({ ...createGame(names), status: "playing" });
    setHandoff(true);
  }

  function attack(row: number, column: number) {
    if (view !== "player" || handoff || helpOpen || confirmEnd) return;
    const next = fireShot(game, row, column);
    if (next === game) return;
    setGame(next);
    setHandoff(next.status === "playing");
  }

  function changeView(next: "player" | "admin") {
    if (next === view) return;
    setView(next);
    if (next === "player" && playing) setHandoff(true);
  }

  function resetGame() {
    setGame(createGame(names));
    setView("player");
    setHandoff(false);
  }

  return (
    <div className="app-shell">
      <header className="main-header">
        <a className="brand" href="#inicio" aria-label="Batalha Naval, início">
          <span className="brand-mark">
            <Icon name="sonar" size={27} />
          </span>
          <span>
            Batalha <strong>Naval</strong>
          </span>
        </a>
        <nav aria-label="Visões da partida">
          <button
            className={view === "player" ? "nav-button active" : "nav-button"}
            aria-pressed={view === "player"}
            onClick={() => changeView("player")}
          >
            <Icon name="target" size={17} /> Jogar
          </button>
          <button
            className={view === "admin" ? "nav-button active" : "nav-button"}
            aria-pressed={view === "admin"}
            onClick={() => changeView("admin")}
          >
            <Icon name="shield" size={17} /> Administrador
          </button>
        </nav>
        <button className="help-button" onClick={() => setHelpOpen(true)}>
          <Icon name="help" size={19} />
          <span>Como jogar</span>
        </button>
      </header>

      <main id="inicio">
        {hidden ? (
          <section className="handoff-screen" aria-label="Mapas ocultos">
            <Icon name="sonar" size={64} />
            <p>Aguardando o próximo jogador</p>
          </section>
        ) : (
          <>
            {ready && view === "player" ? (
              <section className="setup-window">
                <div className="window-bar">
                  <span>
                    <Icon name="sonar" size={17} /> Batalha Naval
                  </span>
                  <span>Preparação</span>
                </div>
                <div className="setup-content">
                  <div className="setup-sonar" aria-hidden="true">
                    <Icon name="sonar" size={80} />
                  </div>
                  <h1>
                    Uma batalha.
                    <br />
                    <em>Dois jogadores.</em>
                  </h1>
                  <p>Dois jogadores no mesmo dispositivo</p>
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      startGame();
                    }}
                  >
                    <div className="name-fields">
                      {names.map((name, index) => (
                        <label key={index}>
                          Jogador {index + 1}
                          <input
                            maxLength={20}
                            value={name}
                            onChange={(event) =>
                              setNames((previous) => {
                                const next: [string, string] = [...previous];
                                next[index] = event.target.value;
                                return next;
                              })
                            }
                          />
                        </label>
                      ))}
                    </div>
                    <p className="setup-note">
                      As duas frotas serão sorteadas. Cada jogador terá{" "}
                      {FLEET.length} navios em um mapa de 10 × 10 casas.
                    </p>
                    <div className="setup-actions">
                      <button className="button button-lime" type="submit">
                        <Icon name="target" size={19} /> Iniciar partida
                      </button>
                      <button
                        className="button button-light"
                        type="button"
                        onClick={() => setHelpOpen(true)}
                      >
                        Como jogar
                      </button>
                    </div>
                  </form>
                </div>
                <div className="setup-footer">
                  Porta-aviões · 2 destróieres · 2 fragatas
                </div>
              </section>
            ) : (
              <>
                <section
                  className={`status-bar ${finished ? "finished" : ""}`}
                  aria-label="Situação da partida"
                >
                  <div
                    className="status-message"
                    role="status"
                    aria-live="polite"
                  >
                    <span className="eyebrow">
                      {view === "admin"
                        ? "ADMINISTRADOR"
                        : finished
                          ? "FIM DA PARTIDA"
                          : `TURNO ${game.history.length + 1}`}
                    </span>
                    <h1>
                      {game.winner !== null
                        ? `${game.players[game.winner].name} venceu!`
                        : game.status === "ended"
                          ? "Partida encerrada pelo administrador"
                          : view === "admin"
                            ? "Visão do administrador"
                            : `Vez de ${player.name}`}
                    </h1>
                    <p>
                      {finished
                        ? game.winner !== null
                          ? `Todos os ${FLEET.length} navios adversários foram afundados.`
                          : "Sem vencedor. Os mapas estão disponíveis para consulta."
                        : view === "admin"
                          ? "Navios e ataques de cada jogador · mapas de consulta"
                          : `Escolha uma casa no mapa de ${enemy.name}.`}
                    </p>
                  </div>
                  {view === "admin" && playing && (
                    <button
                      className="button button-danger"
                      onClick={() => setConfirmEnd(true)}
                    >
                      <Icon name="close" size={18} /> Encerrar partida
                    </button>
                  )}
                  {view === "player" && finished && (
                    <button className="button button-lime" onClick={resetGame}>
                      Jogar de novo
                    </button>
                  )}
                </section>
                {view === "admin" ? (
                  <AdminBoards
                    players={game.players}
                    names={
                      ready
                        ? names
                        : [game.players[0].name, game.players[1].name]
                    }
                  />
                ) : (
                  <>
                    <div className="boards player-boards">
                      <div className="radar-column">
                        <Board
                          board={enemy.board}
                          kind="radar"
                          title="Mapa adversário"
                          subtitle={`DISPAROS CONTRA ${enemy.name}`}
                          reveal={finished}
                          canShoot={playing}
                          onShoot={attack}
                        />
                        <Legend />
                      </div>
                      <div className="defense-column">
                        <Board
                          board={player.board}
                          kind="fleet"
                          title="Meus navios"
                          subtitle={`DEFESA DE ${player.name}`}
                          reveal
                        />
                        <section
                          className="fleet-panel"
                          aria-label="Situação da frota"
                        >
                          <div className="section-caption">
                            <span>
                              {remaining} / {TOTAL_SHIP_CELLS} partes intactas
                            </span>
                            <span>
                              {FLEET.length - countSunkShips(player.board)}{" "}
                              navios restantes
                            </span>
                          </div>
                          <div className="integrity-track">
                            <span
                              style={{
                                width: `${(remaining / TOTAL_SHIP_CELLS) * 100}%`,
                              }}
                            />
                          </div>
                          <div className="fleet-list">
                            {FLEET.map((ship) => (
                              <div
                                className={
                                  isShipSunk(player.board, ship.id)
                                    ? "fleet-item fleet-sunk"
                                    : "fleet-item"
                                }
                                key={ship.id}
                              >
                                <strong>{ship.name}</strong>
                                <span>
                                  {isShipSunk(player.board, ship.id)
                                    ? "Afundado"
                                    : `${ship.size} casas`}
                                </span>
                              </div>
                            ))}
                          </div>
                        </section>
                      </div>
                    </div>
                    <section className="bottom-panels">
                      <div className="log-panel">
                        <h2>Histórico de tiros</h2>
                        {game.history.length === 0 ? (
                          <p className="empty-log">
                            Escolha uma casa no mapa adversário para atirar.
                          </p>
                        ) : (
                          <ol
                            className="shot-list"
                            aria-label="Últimos disparos"
                          >
                            {game.history
                              .slice(-4)
                              .reverse()
                              .map((shot, index) => (
                                <li key={game.history.length - index}>
                                  <span>{game.players[shot.player].name}</span>
                                  <strong>
                                    {coordinate(shot.row, shot.column)}
                                  </strong>
                                  <span
                                    className={`shot-result ${shot.result}`}
                                  >
                                    {resultLabels[shot.result]}
                                    {shot.result === "sunk"
                                      ? ` · ${shot.shipName}`
                                      : ""}
                                  </span>
                                </li>
                              ))}
                          </ol>
                        )}
                      </div>
                      <div className="stats-panel">
                        <h2>Desempenho de {player.name}</h2>
                        <div className="stats">
                          <div>
                            <strong>{shots.length}</strong>
                            <span>Disparos</span>
                          </div>
                          <div>
                            <strong>
                              {shots.length
                                ? Math.round((hits / shots.length) * 100)
                                : 0}
                              %
                            </strong>
                            <span>Acertos (%)</span>
                          </div>
                          <div>
                            <strong>
                              {countSunkShips(enemy.board)}/{FLEET.length}
                            </strong>
                            <span>Afundados</span>
                          </div>
                        </div>
                      </div>
                    </section>
                  </>
                )}
              </>
            )}
          </>
        )}
      </main>
      <footer className="page-footer">
        <span>Batalha Naval</span>
        <span>Dois jogadores · um dispositivo</span>
      </footer>

      {hidden && (
        <Modal title="Passagem de turno" className="handoff-modal">
          <div className="modal-symbol">
            <Icon name="sonar" size={42} />
          </div>
          {lastShot && (
            <p className={`last-shot ${lastShot.result}`}>
              {game.players[lastShot.player].name} ·{" "}
              {coordinate(lastShot.row, lastShot.column)} ·{" "}
              {resultLabels[lastShot.result]}
              {lastShot.result === "sunk" ? ` (${lastShot.shipName})` : ""}
            </p>
          )}
          <h2>Vez de {player.name}</h2>
          <p>
            Entregue o dispositivo a este jogador.
            <br />
            Ele verá sua frota ao assumir.
          </p>
          <button
            className="button button-lime"
            onClick={() => setHandoff(false)}
          >
            Jogar como {player.name}
          </button>
          <button className="admin-link" onClick={() => changeView("admin")}>
            <Icon name="shield" size={15} /> Abrir visão do administrador
          </button>
        </Modal>
      )}
      {helpOpen && (
        <Modal title="Como jogar" onClose={() => setHelpOpen(false)}>
          <h2>Encontre a frota adversária.</h2>
          <ol className="rules">
            <li>
              Definam os nomes e iniciem. Cada frota tem um porta-aviões de 4
              casas, dois destróieres de 3 e duas fragatas de 2, sorteados na
              horizontal ou vertical.
            </li>
            <li>
              No seu turno, clique em uma casa do{" "}
              <strong>Mapa adversário</strong>. B3 significa linha B, coluna 3.
            </li>
            <li>
              Água significa que a casa estava vazia. Um acerto atinge uma parte
              do navio. Se uma fragata ocupa B3 e B4, atingir as duas casas a
              afunda.
            </li>
            <li>
              Após cada tiro válido, inclusive um acerto, passe o dispositivo. A
              mesma casa do adversário só pode receber um tiro.
            </li>
            <li>
              Quem afundar os {FLEET.length} navios adversários primeiro vence.
            </li>
          </ol>
          <Legend />
          <p className="admin-note">
            O administrador observa os navios e os ataques dos dois jogadores e
            pode encerrar a partida. Essa visão é de confiança, sem senha.
            Recarregar a página reinicia o jogo.
          </p>
          <button
            className="button button-lime"
            onClick={() => setHelpOpen(false)}
          >
            Entendi
          </button>
        </Modal>
      )}
      {confirmEnd && (
        <Modal title="Encerrar partida" onClose={() => setConfirmEnd(false)}>
          <h2>Encerrar a partida?</h2>
          <p>
            O administrador encerrará esta partida sem declarar um vencedor.
          </p>
          <div className="modal-actions">
            <button
              className="button button-light"
              onClick={() => setConfirmEnd(false)}
            >
              Continuar partida
            </button>
            <button
              className="button button-danger"
              onClick={() => {
                setGame(endGame(game));
                setHandoff(false);
                setConfirmEnd(false);
              }}
            >
              Encerrar agora
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Legend() {
  return (
    <div className="legend" aria-label="Legenda">
      <span>
        <i className="legend-ship" /> Navio
      </span>
      <span>
        <i>•</i> Água
      </span>
      <span>
        <i className="legend-hit">×</i> Acerto
      </span>
      <span>
        <i className="legend-sunk">⊗</i> Afundado
      </span>
    </div>
  );
}
