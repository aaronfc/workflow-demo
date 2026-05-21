const test = require("node:test");
const assert = require("node:assert/strict");

const { resolveBlast } = require("../blast-resolver.js");

function grid(rows) {
  return rows.map((row) => row.split(""));
}

test("blast destroys a cracked wall one tile north of the bomb", () => {
  const before = grid([
    "...",
    ".X.",
    "...",
  ]);
  const { grid: after } = resolveBlast(before, { row: 2, column: 1 });
  assert.equal(after[1][1], ".");
});

test("blast destroys cracked walls in all 4 cardinal directions and the bomb tile itself", () => {
  const before = grid([
    ".X.",
    "XXX",
    ".X.",
  ]);
  const { grid: after } = resolveBlast(before, { row: 1, column: 1 });
  assert.deepEqual(after, grid([
    "...",
    "...",
    "...",
  ]));
});

test("blast does not destroy cracked walls outside the radius-1 cross", () => {
  const before = grid([
    "X.X",
    ".X.",
    "X.X",
  ]);
  const { grid: after } = resolveBlast(before, { row: 1, column: 1 });
  assert.deepEqual(after, grid([
    "X.X",
    "...",
    "X.X",
  ]));
});

test("blast destroys a slime in the blast radius", () => {
  const before = grid([
    "...",
    "SXS",
    "...",
  ]);
  // Bomb at (1,1) — center X plus the two adjacent S tiles all blow up.
  const { grid: after } = resolveBlast(before, { row: 1, column: 1 });
  assert.deepEqual(after, grid([
    "...",
    "...",
    "...",
  ]));
});

test("blast leaves slimes outside the cross alone", () => {
  const before = grid([
    "S.S",
    ".X.",
    "S.S",
  ]);
  const { grid: after } = resolveBlast(before, { row: 1, column: 1 });
  assert.deepEqual(after, grid([
    "S.S",
    "...",
    "S.S",
  ]));
});

test("blast reports playerHit=true when the player stands in a blast cell", () => {
  const before = grid([
    "...",
    ".X.",
    "...",
  ]);
  const { playerHit } = resolveBlast(
    before,
    { row: 1, column: 1 },
    { row: 1, column: 1 },
  );
  assert.equal(playerHit, true);
});

test("blast reports playerHit=true when the player is on the cardinal edge of the blast", () => {
  const before = grid([
    "...",
    ".X.",
    "...",
  ]);
  const { playerHit } = resolveBlast(
    before,
    { row: 1, column: 1 },
    { row: 0, column: 1 },
  );
  assert.equal(playerHit, true);
});

test("blast reports playerHit=false when the player is outside the blast", () => {
  const before = grid([
    "....",
    ".X..",
    "....",
  ]);
  const { playerHit } = resolveBlast(
    before,
    { row: 1, column: 1 },
    { row: 1, column: 3 },
  );
  assert.equal(playerHit, false);
});

test("blast reports playerHit=false when no player position is supplied", () => {
  const before = grid([
    "...",
    ".X.",
    "...",
  ]);
  const { playerHit } = resolveBlast(before, { row: 1, column: 1 });
  assert.equal(playerHit, false);
});

test("key and exit tiles in the blast are unchanged", () => {
  const before = grid([
    ".K.",
    ".X.",
    ".E.",
  ]);
  const { grid: after } = resolveBlast(before, { row: 1, column: 1 });
  assert.deepEqual(after, grid([
    ".K.",
    "...",
    ".E.",
  ]));
});

test("stone walls in the blast are unchanged", () => {
  const before = grid([
    ".#.",
    "#X#",
    ".#.",
  ]);
  const { grid: after } = resolveBlast(before, { row: 1, column: 1 });
  assert.deepEqual(after, grid([
    ".#.",
    "#.#",
    ".#.",
  ]));
});
