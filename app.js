const levelRows = [
  "############",
  "#@..X...E..#",
  "#.#.#.####.#",
  "#.#...#....#",
  "#.###.#.##.#",
  "#...K.#....#",
  "###.#.#.##.#",
  "#.....#..S.#",
  "############",
];

const tileInfo = {
  ".": { type: "floor", label: "", name: "floor" },
  "#": { type: "wall", label: "#", name: "stone wall" },
  "X": { type: "cracked", label: "X", name: "cracked wall" },
  "K": { type: "key", label: "K", name: "key" },
  "E": { type: "exit", label: "E", name: "exit" },
  "S": { type: "slime", label: "S", name: "slime" },
};

const keyMoves = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
  w: [-1, 0],
  s: [1, 0],
  a: [0, -1],
  d: [0, 1],
};

const gridEl = document.querySelector("#grid");
const statusEl = document.querySelector("#status-value");
const healthEl = document.querySelector("#health-value");
const keyEl = document.querySelector("#key-value");
const movesEl = document.querySelector("#move-value");
const messageEl = document.querySelector("#message");
const controlsEl = document.querySelector(".controls");
const resetButton = document.querySelector("[data-reset]");

let state = createInitialState();

function createInitialState() {
  const grid = levelRows.map((row) => row.split(""));
  const player = { row: 0, column: 0 };

  grid.forEach((row, rowIndex) => {
    row.forEach((cell, columnIndex) => {
      if (cell === "@") {
        player.row = rowIndex;
        player.column = columnIndex;
        grid[rowIndex][columnIndex] = ".";
      }
    });
  });

  return {
    grid,
    player,
    bomb: null,
    hasKey: false,
    health: 3,
    moves: 0,
    status: "playing",
    message: "Use the controls to explore the dungeon.",
  };
}

function tileAt(row, column) {
  if (!state.grid[row] || !state.grid[row][column]) {
    return "#";
  }

  return state.grid[row][column];
}

function setTile(row, column, value) {
  state.grid[row][column] = value;
}

function isBlocked(tile) {
  return tile === "#" || tile === "X";
}

function isBlockedAt(row, column) {
  if (isBlocked(tileAt(row, column))) {
    return true;
  }
  return BombLifecycle.isBombBlocking(state, row, column);
}

function movePlayer(rowDelta, columnDelta) {
  if (state.status !== "playing") {
    return;
  }

  const nextRow = state.player.row + rowDelta;
  const nextColumn = state.player.column + columnDelta;
  const targetTile = tileAt(nextRow, nextColumn);

  if (isBlockedAt(nextRow, nextColumn)) {
    if (targetTile === "X") {
      state.message = "The cracked wall will not move.";
    } else if (targetTile === "#") {
      state.message = "Stone blocks the way.";
    } else {
      state.message = "Your bomb blocks the way.";
    }
    render();
    return;
  }

  state.player.row = nextRow;
  state.player.column = nextColumn;
  state.moves += 1;
  resolveTile(targetTile, nextRow, nextColumn);

  if (state.status !== "lost") {
    tickBomb();
  }

  render();
}

function tickBomb() {
  const { state: nextState, detonated } = BombLifecycle.advanceFuse(state);
  state = nextState;
  if (!detonated) {
    return;
  }
  const origin = { row: state.bomb.row, column: state.bomb.column };
  const { grid: nextGrid, playerHit } = BlastResolver.resolveBlast(
    state.grid,
    origin,
    state.player,
  );
  state.grid = nextGrid;
  state.bomb = null;

  if (playerHit && state.status !== "won") {
    state.health -= 1;
    if (state.health <= 0) {
      state.status = "lost";
      state.message = "Your own bomb undoes you. Reset to try again.";
    } else {
      state.message = "Your bomb scorches you.";
    }
  } else if (state.status === "playing") {
    state.message = "Boom! The blast clears the dust.";
  }
}

function dropBomb() {
  if (state.status !== "playing") {
    return;
  }
  if (!BombLifecycle.canPlaceBomb(state)) {
    state.message = "You already have a bomb out.";
    render();
    return;
  }
  state = BombLifecycle.placeBomb(state);
  state.message = "Bomb placed. Step away.";
  render();
}

function resolveTile(tile, row, column) {
  if (tile === "K") {
    state.hasKey = true;
    state.message = "Key collected. Find the exit.";
    setTile(row, column, ".");
    return;
  }

  if (tile === "S") {
    state.health -= 1;
    state.message = "A slime burns you. Keep moving.";

    if (state.health <= 0) {
      state.status = "lost";
      state.message = "You collapsed in the dungeon. Reset to try again.";
    }

    return;
  }

  if (tile === "E") {
    state.status = "won";
    state.message = "You escaped the dungeon.";
    return;
  }

  state.message = "The corridor is quiet.";
}

function render() {
  document.body.dataset.status = state.status;
  statusEl.textContent = state.status === "playing" ? "Playing" : state.status === "won" ? "Escaped" : "Lost";
  healthEl.textContent = state.health;
  keyEl.textContent = state.hasKey ? "Yes" : "No";
  movesEl.textContent = state.moves;
  messageEl.textContent = state.message;

  gridEl.style.setProperty("--columns", state.grid[0].length);
  gridEl.innerHTML = state.grid
    .flatMap((row, rowIndex) => {
      return row.map((cell, columnIndex) => {
        const tile = tileForCell(rowIndex, columnIndex, cell);
        return `
          <div class="tile tile-${tile.type}" aria-label="Row ${rowIndex + 1}, column ${columnIndex + 1}: ${tile.name}">
            ${tile.label}
          </div>
        `;
      });
    })
    .join("");
}

function tileForCell(rowIndex, columnIndex, cell) {
  const hasPlayer = state.player.row === rowIndex && state.player.column === columnIndex;
  const hasBomb = state.bomb && state.bomb.row === rowIndex && state.bomb.column === columnIndex;

  if (hasPlayer && hasBomb) {
    return {
      type: "player-bomb",
      label: `@${state.bomb.fuse}`,
      name: `player on bomb (fuse ${state.bomb.fuse})`,
    };
  }
  if (hasBomb) {
    return {
      type: "bomb",
      label: String(state.bomb.fuse),
      name: `bomb (fuse ${state.bomb.fuse})`,
    };
  }
  if (hasPlayer) {
    return { type: "player", label: "@", name: "player" };
  }
  return tileInfo[cell];
}

function resetGame() {
  state = createInitialState();
  render();
}

window.addEventListener("keydown", (event) => {
  if (event.key === "b" || event.key === "B") {
    event.preventDefault();
    dropBomb();
    return;
  }

  const move = keyMoves[event.key];
  if (!move) {
    return;
  }

  event.preventDefault();
  movePlayer(move[0], move[1]);
});

controlsEl.addEventListener("click", (event) => {
  const button = event.target.closest("[data-move]");
  if (!button) {
    return;
  }

  const [rowDelta, columnDelta] = button.dataset.move.split(",").map(Number);
  movePlayer(rowDelta, columnDelta);
});

resetButton.addEventListener("click", resetGame);

render();
