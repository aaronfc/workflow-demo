const CARDINAL_OFFSETS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export function resolveBlast({ grid, origin }) {
  const nextGrid = grid.map((row) => row.slice());
  let destroyedCount = 0;

  const blastTiles = [
    [origin.row, origin.column],
    ...CARDINAL_OFFSETS.map(([dRow, dCol]) => [origin.row + dRow, origin.column + dCol]),
  ];

  for (const [row, column] of blastTiles) {
    if (row < 0 || row >= nextGrid.length || column < 0 || column >= nextGrid[0].length) {
      continue;
    }

    if (nextGrid[row][column] === "X") {
      nextGrid[row][column] = ".";
      destroyedCount += 1;
    }
  }

  return { nextGrid, playerHit: false, destroyedCount };
}
