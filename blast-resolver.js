const CARDINAL_OFFSETS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export function resolveBlast({ grid, origin, player }) {
  const nextGrid = grid.map((row) => row.slice());
  let destroyedWalls = 0;
  let destroyedSlimes = 0;
  let playerHit = false;

  const blastTiles = [
    [origin.row, origin.column],
    ...CARDINAL_OFFSETS.map(([dRow, dCol]) => [origin.row + dRow, origin.column + dCol]),
  ];

  for (const [row, column] of blastTiles) {
    if (row < 0 || row >= nextGrid.length || column < 0 || column >= nextGrid[0].length) {
      continue;
    }

    if (player && player.row === row && player.column === column) {
      playerHit = true;
    }

    const tile = nextGrid[row][column];
    if (tile === "X") {
      nextGrid[row][column] = ".";
      destroyedWalls += 1;
    } else if (tile === "S") {
      nextGrid[row][column] = ".";
      destroyedSlimes += 1;
    }
  }

  return {
    nextGrid,
    playerHit,
    destroyedWalls,
    destroyedSlimes,
    destroyedCount: destroyedWalls + destroyedSlimes,
  };
}
