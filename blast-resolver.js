(function (global) {
  const CROSS_OFFSETS = [
    [0, 0],
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  function resolveBlast(grid, origin, player) {
    const next = grid.map((row) => row.slice());
    let playerHit = false;

    for (const [dRow, dCol] of CROSS_OFFSETS) {
      const r = origin.row + dRow;
      const c = origin.column + dCol;
      if (!next[r] || next[r][c] === undefined) continue;
      if (next[r][c] === "X" || next[r][c] === "S") {
        next[r][c] = ".";
      }
      if (player && player.row === r && player.column === c) {
        playerHit = true;
      }
    }

    return { grid: next, playerHit };
  }

  const api = { resolveBlast };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    global.BlastResolver = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
