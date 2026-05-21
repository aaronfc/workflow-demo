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
  "*": { type: "bomb", label: "*", name: "bomb" },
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
const bombEl = document.querySelector("#bomb-value");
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
    hasKey: false,
    health: 3,
    moves: 0,
    bombs: 1,
    bomb: null,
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
  return tile === "#" || tile === "X" || tile === "*";
}

function movePlayer(rowDelta, columnDelta) {
  if (state.status !== "playing") {
    return;
  }

  const nextRow = state.player.row + rowDelta;
  const nextColumn = state.player.column + columnDelta;
  const targetTile = tileAt(nextRow, nextColumn);

  if (isBlocked(targetTile)) {
    if (targetTile === "X") {
      state.message = "The cracked wall will not move.";
    } else if (targetTile === "*") {
      state.message = "The bomb is in the way. Go around.";
    } else {
      state.message = "Stone blocks the way.";
    }
    render();
    return;
  }

  state.player.row = nextRow;
  state.player.column = nextColumn;
  state.moves += 1;
  resolveTile(targetTile, nextRow, nextColumn);

  if (state.bomb && state.status === "playing") {
    state.bomb.movesUntilBoom -= 1;
    if (state.bomb.movesUntilBoom <= 0) {
      detonate();
    }
  }

  render();
}

function placeBomb() {
  if (state.status !== "playing") {
    return;
  }

  if (state.bombs === 0) {
    state.message = "No bomb ready — wait for the last one to blow.";
    render();
    return;
  }

  setTile(state.player.row, state.player.column, "*");
  state.bomb = {
    row: state.player.row,
    column: state.player.column,
    movesUntilBoom: 2,
  };
  state.bombs = 0;
  state.moves += 1;
  state.message = "You drop a bomb at your feet. Better keep moving.";
  render();
}

function detonate() {
  const { row, column } = state.bomb;
  const blastTiles = [
    [row, column],
    [row - 1, column],
    [row + 1, column],
    [row, column - 1],
    [row, column + 1],
  ];

  let playerHit = false;
  let slimeKilled = false;
  let wallBroken = false;

  for (const [r, c] of blastTiles) {
    if (!state.grid[r] || state.grid[r][c] === undefined) {
      continue;
    }

    const tile = state.grid[r][c];

    if (tile === "X") {
      setTile(r, c, ".");
      wallBroken = true;
    } else if (tile === "S") {
      setTile(r, c, ".");
      slimeKilled = true;
    }

    if (state.player.row === r && state.player.column === c) {
      playerHit = true;
    }
  }

  setTile(state.bomb.row, state.bomb.column, ".");
  state.bomb = null;
  state.bombs = 1;

  if (playerHit) {
    state.health -= 1;
    if (state.health <= 0) {
      state.status = "lost";
      state.message = "The blast caught you. Reset to try again.";
      return;
    }
    state.message = "The blast caught you. You stagger but stand.";
    return;
  }

  if (slimeKilled) {
    state.message = "The blast vapourises a slime.";
    return;
  }

  if (wallBroken) {
    state.message = "A cracked wall crumbles.";
    return;
  }

  state.message = "Bomb detonates harmlessly.";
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
  bombEl.textContent = state.bombs ? "Yes" : "No";
  movesEl.textContent = state.moves;
  messageEl.textContent = state.message;

  gridEl.style.setProperty("--columns", state.grid[0].length);
  gridEl.innerHTML = state.grid
    .flatMap((row, rowIndex) => {
      return row.map((cell, columnIndex) => {
        const hasPlayer = state.player.row === rowIndex && state.player.column === columnIndex;
        const tile = hasPlayer ? { type: "player", label: "@", name: "player" } : tileInfo[cell];
        return `
          <div class="tile tile-${tile.type}" aria-label="Row ${rowIndex + 1}, column ${columnIndex + 1}: ${tile.name}">
            ${tile.label}
          </div>
        `;
      });
    })
    .join("");
}

function resetGame() {
  state = createInitialState();
  render();
}

window.addEventListener("keydown", (event) => {
  if (event.key === "b" || event.key === "B") {
    event.preventDefault();
    placeBomb();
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
