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
