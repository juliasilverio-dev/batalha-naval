<div align="center">

<img src="public/favicon.svg" width="64" height="64" alt="Radar de Batalha Naval" />

# BATALHA NAVAL

**Dois jogadores. Uma matriz de possibilidades.**

`REACT` · `TYPESCRIPT` · `PRJ.ED.8`

[Iniciar](#iniciar) · [Como jogar](#como-jogar) · [Estrutura de dados](#estrutura-de-dados) · [Testes](#testes)

</div>

```text
┌─ BATALHA NAVAL ──────────────────────────────────┐
│                                                  │
│  MAPA ............ 10 × 10                       │
│  TRIPULAÇÃO ...... 2 jogadores                   │
│  FROTA ........... 5 navios por jogador          │
│  MISSÃO .......... afundar a frota adversária    │
│                                                  │
└──────────────────────────────────────────────────┘
```

Projeto da disciplina de **Estrutura de Dados**, pensado para o segundo semestre de Desenvolvimento de Software. A interface usa barras cromadas, molduras azul-marinho, botões verde-lima e acertos em rosa. O mapa adversário aparece primeiro no celular e os mapas ficam ocultos durante a passagem do dispositivo.

O mapa é representado por um **array bidimensional**. O jogo continua até alguém afundar toda a frota adversária ou o administrador encerrar a partida.

## Iniciar

Você precisa de **Node.js 22 ou superior**, npm e um navegador atualizado. Confira a instalação no terminal.

```bash
node --version
npm --version
```

Na pasta do projeto, instale as dependências e inicie o jogo.

```bash
npm install
npm run dev
```

Abra o endereço indicado no terminal, normalmente **http://localhost:5173**. Mantenha o terminal aberto enquanto joga. Para encerrar o servidor de desenvolvimento, pressione **Ctrl + C** nesse terminal.

Se aparecer `comando não encontrado` para `node` ou `npm`, confira se o Node.js está instalado e disponível no `PATH` do terminal. Depois da instalação, abra um novo terminal e repita a verificação de versão.

## Como jogar

Cada jogador tem navios escondidos em um mapa. Na sua vez, você escolhe uma coordenada para tentar acertar um navio adversário. As letras indicam as linhas e os números indicam as colunas. **B3** significa linha B, coluna 3.

1. Preencham os nomes e cliquem em **Iniciar partida**. O sistema sorteia os navios na horizontal ou vertical, respeitando os limites do mapa e evitando sobreposições.
2. Na passagem de turno, o jogador indicado clica em **Jogar como…**.
3. **Meus navios** mostra seus navios e os tiros recebidos. Clique em uma casa do **Mapa adversário** para atacar.
4. Confira o resultado e passe o dispositivo. A vez muda após todo disparo válido, inclusive um acerto.
5. Continue até afundar os cinco navios adversários. Ao fim, **Jogar de novo** volta à preparação.

| No mapa      | Significado                                  |
| ------------ | -------------------------------------------- |
| Casa vazia   | Coordenada ainda não explorada no mapa adversário      |
| Bloco azul   | Parte de um navio visível na frota           |
| `•` Água     | A casa atacada estava vazia                  |
| `×` Acerto   | Uma parte de um navio foi atingida           |
| `⊗` Afundado | Todas as casas daquele navio foram atingidas |

Se uma fragata ocupa **B3 e B4**, o tiro em B3 atinge uma parte. Atingir B4 depois afunda o navio. Cada casa do mesmo adversário só pode receber um disparo.

### Frota por jogador

| Navio              | Quantidade | Casas por navio | Total de casas |
| ------------------ | ---------: | --------------: | -------------: |
| Porta-aviões       |          1 |               4 |              4 |
| Destróier          |          2 |               3 |              6 |
| Fragata            |          2 |               2 |              4 |
| **Frota completa** |      **5** |                 |         **14** |

O enunciado define quatro posições para o porta-aviões. Os tamanhos dos destróieres e das fragatas foram adotados como três e duas casas. O tabuleiro 10 × 10, o posicionamento automático e a alternância após acertos também são decisões do projeto. Navios podem encostar.

### Visão do administrador

A aba **Administrador** apresenta dois mapas de cada participante, totalizando quatro tabuleiros de consulta.

| Visão         | O que permite                                                        |
| ------------- | -------------------------------------------------------------------- |
| Jogador 1     | Ver a própria frota e disparar no mapa adversário durante seu turno |
| Jogador 2     | Ver a própria frota e disparar no mapa adversário durante seu turno |
| Administrador | Observar os navios e os ataques dos dois jogadores e encerrar a partida       |

O administrador pode **Encerrar partida** a qualquer momento durante o jogo, inclusive antes do primeiro tiro e na passagem entre jogadores. A confirmação termina a partida **sem vencedor**. Cancelar mantém o estado atual.

Essa visão funciona por confiança no mesmo dispositivo e fica acessível pela navegação. Em uma partida, deixem a observação com uma terceira pessoa. Os dados ficam na memória do navegador e **recarregar a página reinicia a partida**.

## Estrutura de dados

```ts
interface Cell {
  shipId: number | null;
  shot: boolean;
}

type Board = Cell[][];
```

Cada célula guarda o identificador do navio que a ocupa e se recebeu um disparo. `null` representa uma casa sem navio. Os dois índices da matriz representam **linha e coluna**, começando em zero.

```ts
// B3 corresponde à segunda linha e à terceira coluna.
board[1][2];
```

Cada jogador tem uma matriz de sua frota. O mapa adversário exibe a matriz do outro jogador com os navios intactos ocultos. Assim, o disparo fica registrado em um único lugar e pode aparecer tanto no mapa de ataques do atacante quanto na frota do defensor.

A lista `FLEET` define os cinco navios. `TOTAL_SHIP_CELLS` soma suas posições. O histórico é um array que recebe um registro a cada tiro válido.

### Do clique ao resultado

```text
  Clique em B3 no mapa adversário
           │
           ▼
  Board chama onShoot(1, 2)
           │
           ▼
  App executa attack(1, 2)
           │
           ▼
  fireShot valida e copia a matriz adversária
           │
           ▼
  Marca o tiro e verifica água, acerto ou afundamento
           │
           ▼
  Registra o disparo e decide vitória ou troca de vez
           │
           ▼
  setGame atualiza o estado e o React redesenha a tela
```

`fireShot` preserva o estado anterior ao copiar a matriz. Tiros repetidos, coordenadas inválidas e disparos fora de uma partida em andamento devolvem o mesmo estado. A vitória acontece quando todas as casas de navio do adversário receberam tiros.

O acesso a uma casa é **O(1)**. Copiar e percorrer um mapa de lado `n` é **O(n²)**. Como a jogada também copia o histórico com `h` registros, seu custo é **O(n² + h)**. Neste projeto, `n` vale 10.

## Arquivos do projeto

```text
batalha-naval/
├── docs/
│   └── task.png                  Enunciado original
├── public/
│   └── favicon.svg               Símbolo do radar
├── src/
│   ├── components/
│   │   ├── AdminBoards.tsx       Mapas de consulta do administrador
│   │   ├── Board.tsx             Tabuleiro reutilizado nas três visões
│   │   ├── Board.test.tsx        Testes de renderização e permissões
│   │   ├── Icon.tsx              Ícones da interface
│   │   ├── Modal.tsx             Diálogos e passagem de turno
│   │   ├── PlayerStats.tsx       Desempenho por jogador e resumo final dos dois
│   │   └── PlayerStats.test.tsx  Regressões do desempenho e dos encerramentos
│   ├── game/
│   │   ├── types.ts              Tipos das células e da partida
│   │   ├── game.ts               Matrizes, sorteio e regras
│   │   └── game.test.ts          Testes das regras
│   ├── App.tsx                   Estado e integração das telas
│   ├── main.tsx                  Inicialização do React
│   └── styles.css                Aparência e responsividade
├── index.html                    Página de entrada
├── package.json                  Dependências e comandos
├── tsconfig.json                 Configuração do TypeScript
└── vite.config.ts                Configuração do Vite
```

O React guarda a partida com `useState` no `App`. Os componentes recebem os dados por propriedades. As regras ficam em funções TypeScript no módulo `game`, executadas no navegador. Essa organização permite estudar a matriz e a jogada antes de ler os detalhes do visual.


## Testes

| Comando           | Resultado                                                             |
| ----------------- | --------------------------------------------------------------------- |
| `npm run dev`     | Inicia o desenvolvimento com atualização da página durante as edições |
| `npm test`        | Executa os testes das regras e da renderização dos tabuleiros         |
| `npm run build`   | Verifica os tipos e gera a versão de produção em `dist/`              |
| `npm run preview` | Serve uma prévia local da versão já compilada                         |

---

<div align="center">

**BATALHA NAVAL** · `PRJ.ED.8` · **ESTRUTURA DE DADOS**

</div>
