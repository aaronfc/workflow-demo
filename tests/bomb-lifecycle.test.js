const test = require("node:test");
const assert = require("node:assert/strict");

const {
  canPlaceBomb,
  placeBomb,
  advanceFuse,
  isBombBlocking,
} = require("../bomb-lifecycle.js");

test("canPlaceBomb is true when no bomb is active", () => {
  const state = { bomb: null, player: { row: 1, column: 1 } };
  assert.equal(canPlaceBomb(state), true);
});

test("canPlaceBomb is false when a bomb is already on the grid", () => {
  const state = {
    bomb: { row: 2, column: 3, fuse: 2 },
    player: { row: 1, column: 1 },
  };
  assert.equal(canPlaceBomb(state), false);
});

test("placeBomb places a bomb at the player's position with fuse 2 (placement consumes first tick)", () => {
  const state = { bomb: null, player: { row: 4, column: 5 } };
  const next = placeBomb(state);
  assert.deepEqual(next.bomb, { row: 4, column: 5, fuse: 2 });
});

test("advanceFuse decrements the fuse by 1 and does not detonate when fuse stays above 0", () => {
  const state = {
    bomb: { row: 1, column: 1, fuse: 2 },
    player: { row: 0, column: 0 },
  };
  const { state: next, detonated } = advanceFuse(state);
  assert.equal(next.bomb.fuse, 1);
  assert.equal(detonated, false);
});

test("advanceFuse marks detonated when the fuse hits 0", () => {
  const state = {
    bomb: { row: 1, column: 1, fuse: 1 },
    player: { row: 0, column: 0 },
  };
  const { state: next, detonated } = advanceFuse(state);
  assert.equal(next.bomb.fuse, 0);
  assert.equal(detonated, true);
});

test("advanceFuse is a no-op when there is no active bomb", () => {
  const state = { bomb: null, player: { row: 0, column: 0 } };
  const { state: next, detonated } = advanceFuse(state);
  assert.equal(next.bomb, null);
  assert.equal(detonated, false);
});

test("isBombBlocking is false when no bomb is active", () => {
  const state = { bomb: null, player: { row: 0, column: 0 } };
  assert.equal(isBombBlocking(state, 1, 1), false);
});

test("isBombBlocking is false at the bomb's cell while the player is still standing on it", () => {
  const state = {
    bomb: { row: 2, column: 3, fuse: 2 },
    player: { row: 2, column: 3 },
  };
  assert.equal(isBombBlocking(state, 2, 3), false);
});

test("isBombBlocking is true at the bomb's cell once the player has stepped off", () => {
  const state = {
    bomb: { row: 2, column: 3, fuse: 1 },
    player: { row: 2, column: 4 },
  };
  assert.equal(isBombBlocking(state, 2, 3), true);
});

test("isBombBlocking is false for cells that are not the bomb's cell", () => {
  const state = {
    bomb: { row: 2, column: 3, fuse: 1 },
    player: { row: 2, column: 4 },
  };
  assert.equal(isBombBlocking(state, 5, 5), false);
});
