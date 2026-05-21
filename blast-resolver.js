(function (global) {
  const CROSS_OFFSETS = [
    [0, 0],
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  function resolveBlast(grid, origin) {
    const next = grid.map((row) => row.slice());

    for (const [dRow, dCol] of CROSS_OFFSETS) {
      const r = origin.row + dRow;
      const c = origin.column + dCol;
      if (!next[r] || next[r][c] === undefined) continue;
      if (next[r][c] === "X") {
        next[r][c] = ".";
      }
    }

    return { grid: next };
  }

  const api = { resolveBlast };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    global.BlastResolver = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
