import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { resolveBlast } from "../blast-resolver.js";

function makeGrid(rows) {
  return rows.map((row) => row.split(""));
}

describe("resolveBlast", () => {
  it("destroys a cracked wall north of the origin", () => {
    const grid = makeGrid([
      ".X.",
      "...",
      "...",
    ]);
    const { nextGrid, destroyedCount } = resolveBlast({
      grid,
      origin: { row: 1, column: 1 },
    });
    assert.equal(nextGrid[0][1], ".");
    assert.equal(destroyedCount, 1);
  });

  it("destroys a cracked wall south of the origin", () => {
    const grid = makeGrid([
      "...",
      "...",
      ".X.",
    ]);
    const { nextGrid, destroyedCount } = resolveBlast({
      grid,
      origin: { row: 1, column: 1 },
    });
    assert.equal(nextGrid[2][1], ".");
    assert.equal(destroyedCount, 1);
  });

  it("destroys a cracked wall east of the origin", () => {
    const grid = makeGrid([
      "...",
      "..X",
      "...",
    ]);
    const { nextGrid, destroyedCount } = resolveBlast({
      grid,
      origin: { row: 1, column: 1 },
    });
    assert.equal(nextGrid[1][2], ".");
    assert.equal(destroyedCount, 1);
  });

  it("destroys a cracked wall west of the origin", () => {
    const grid = makeGrid([
      "...",
      "X..",
      "...",
    ]);
    const { nextGrid, destroyedCount } = resolveBlast({
      grid,
      origin: { row: 1, column: 1 },
    });
    assert.equal(nextGrid[1][0], ".");
    assert.equal(destroyedCount, 1);
  });

  it("preserves stone walls in every cardinal direction", () => {
    const grid = makeGrid([
      ".#.",
      "#.#",
      ".#.",
    ]);
    const { nextGrid, destroyedCount } = resolveBlast({
      grid,
      origin: { row: 1, column: 1 },
    });
    assert.equal(nextGrid[0][1], "#");
    assert.equal(nextGrid[2][1], "#");
    assert.equal(nextGrid[1][0], "#");
    assert.equal(nextGrid[1][2], "#");
    assert.equal(destroyedCount, 0);
  });

  it("leaves floor tiles in cardinal positions unchanged", () => {
    const grid = makeGrid([
      "...",
      "...",
      "...",
    ]);
    const { nextGrid, destroyedCount } = resolveBlast({
      grid,
      origin: { row: 1, column: 1 },
    });
    assert.equal(nextGrid[0][1], ".");
    assert.equal(nextGrid[2][1], ".");
    assert.equal(nextGrid[1][0], ".");
    assert.equal(nextGrid[1][2], ".");
    assert.equal(destroyedCount, 0);
  });

  it("does not affect diagonal tiles regardless of their contents", () => {
    const grid = makeGrid([
      "X.X",
      "...",
      "X.X",
    ]);
    const { nextGrid, destroyedCount } = resolveBlast({
      grid,
      origin: { row: 1, column: 1 },
    });
    assert.equal(nextGrid[0][0], "X");
    assert.equal(nextGrid[0][2], "X");
    assert.equal(nextGrid[2][0], "X");
    assert.equal(nextGrid[2][2], "X");
    assert.equal(destroyedCount, 0);
  });

  it("clears the bomb origin tile to floor", () => {
    const grid = makeGrid([
      "...",
      "...",
      "...",
    ]);
    const { nextGrid } = resolveBlast({
      grid,
      origin: { row: 1, column: 1 },
    });
    assert.equal(nextGrid[1][1], ".");
  });

  it("handles blasts adjacent to the grid edge without crashing", () => {
    const grid = makeGrid([
      "X..",
      "...",
      "...",
    ]);
    const result = resolveBlast({
      grid,
      origin: { row: 0, column: 0 },
    });
    assert.equal(result.nextGrid[0][0], ".");
    assert.equal(result.nextGrid[0][1], ".");
    assert.equal(result.nextGrid[1][0], ".");
  });

  it("does not mutate the input grid", () => {
    const grid = makeGrid([
      ".X.",
      "...",
      "...",
    ]);
    const before = grid.map((row) => row.join("")).join("|");
    resolveBlast({
      grid,
      origin: { row: 1, column: 1 },
    });
    const after = grid.map((row) => row.join("")).join("|");
    assert.equal(after, before);
  });

  it("destroys a slime north of the origin", () => {
    const grid = makeGrid([
      ".S.",
      "...",
      "...",
    ]);
    const { nextGrid, destroyedSlimes } = resolveBlast({
      grid,
      origin: { row: 1, column: 1 },
    });
    assert.equal(nextGrid[0][1], ".");
    assert.equal(destroyedSlimes, 1);
  });

  it("destroys a slime south of the origin", () => {
    const grid = makeGrid([
      "...",
      "...",
      ".S.",
    ]);
    const { nextGrid, destroyedSlimes } = resolveBlast({
      grid,
      origin: { row: 1, column: 1 },
    });
    assert.equal(nextGrid[2][1], ".");
    assert.equal(destroyedSlimes, 1);
  });

  it("destroys a slime east of the origin", () => {
    const grid = makeGrid([
      "...",
      "..S",
      "...",
    ]);
    const { nextGrid, destroyedSlimes } = resolveBlast({
      grid,
      origin: { row: 1, column: 1 },
    });
    assert.equal(nextGrid[1][2], ".");
    assert.equal(destroyedSlimes, 1);
  });

  it("destroys a slime west of the origin", () => {
    const grid = makeGrid([
      "...",
      "S..",
      "...",
    ]);
    const { nextGrid, destroyedSlimes } = resolveBlast({
      grid,
      origin: { row: 1, column: 1 },
    });
    assert.equal(nextGrid[1][0], ".");
    assert.equal(destroyedSlimes, 1);
  });

  it("destroys a slime sitting at the bomb origin tile", () => {
    const grid = makeGrid([
      "...",
      ".S.",
      "...",
    ]);
    const { nextGrid, destroyedSlimes } = resolveBlast({
      grid,
      origin: { row: 1, column: 1 },
    });
    assert.equal(nextGrid[1][1], ".");
    assert.equal(destroyedSlimes, 1);
  });

  it("does not destroy slimes on diagonal tiles", () => {
    const grid = makeGrid([
      "S.S",
      "...",
      "S.S",
    ]);
    const { nextGrid, destroyedSlimes } = resolveBlast({
      grid,
      origin: { row: 1, column: 1 },
    });
    assert.equal(nextGrid[0][0], "S");
    assert.equal(nextGrid[0][2], "S");
    assert.equal(nextGrid[2][0], "S");
    assert.equal(nextGrid[2][2], "S");
    assert.equal(destroyedSlimes, 0);
  });

  it("reports playerHit as false in this slice", () => {
    const grid = makeGrid([
      "...",
      "...",
      "...",
    ]);
    const { playerHit } = resolveBlast({
      grid,
      origin: { row: 1, column: 1 },
    });
    assert.equal(playerHit, false);
  });
});
