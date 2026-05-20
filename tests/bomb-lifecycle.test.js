import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import {
  canPlaceBomb,
  placeBomb,
  advanceFuse,
  isBombBlocking,
  BOMB_FUSE,
} from "../bomb-lifecycle.js";

function makeState(overrides = {}) {
  const grid = [
    "....".split(""),
    "....".split(""),
    "....".split(""),
    "....".split(""),
  ];
  return {
    grid,
    player: { row: 1, column: 1 },
    bomb: null,
    health: 3,
    moves: 0,
    status: "playing",
    hasKey: false,
    message: "",
    ...overrides,
  };
}

describe("canPlaceBomb", () => {
  it("returns true when no bomb is on the grid", () => {
    assert.equal(canPlaceBomb(makeState({ bomb: null })), true);
  });

  it("returns false when a bomb is on the grid", () => {
    const state = makeState({ bomb: { row: 1, column: 1, fuse: 3 } });
    assert.equal(canPlaceBomb(state), false);
  });
});

describe("placeBomb", () => {
  it("places a bomb at the player's position with the default fuse", () => {
    const state = makeState({ player: { row: 2, column: 3 } });
    const next = placeBomb(state);
    assert.deepEqual(next.bomb, { row: 2, column: 3, fuse: BOMB_FUSE });
    assert.equal(next.message, "Bomb placed. The fuse is hissing.");
  });

  it("does not change the grid when placed", () => {
    const state = makeState();
    const before = state.grid.map((row) => row.join("")).join("|");
    const next = placeBomb(state);
    const after = next.grid.map((row) => row.join("")).join("|");
    assert.equal(after, before);
  });

  it("returns the same bomb when one is already on the grid", () => {
    const existing = { row: 0, column: 0, fuse: 2 };
    const state = makeState({ bomb: existing });
    const next = placeBomb(state);
    assert.deepEqual(next.bomb, existing);
    assert.equal(next.message, "You only have one bomb.");
  });
});

describe("advanceFuse", () => {
  it("is a no-op when there is no bomb on the grid", () => {
    const state = makeState();
    const next = advanceFuse(state);
    assert.equal(next.bomb, null);
  });

  it("decrements the fuse by one when fuse is greater than 1", () => {
    const state = makeState({ bomb: { row: 0, column: 0, fuse: 3 } });
    const next = advanceFuse(state);
    assert.equal(next.bomb.fuse, 2);
  });

  it("triggers detonation when fuse decrements from 1 to 0", () => {
    const state = makeState({ bomb: { row: 1, column: 1, fuse: 1 } });
    const next = advanceFuse(state);
    assert.equal(next.bomb, null);
  });

  it("destroys cracked walls in the blast region on detonation", () => {
    const grid = [
      "....".split(""),
      ".X..".split(""),
      "....".split(""),
      "....".split(""),
    ];
    const state = makeState({
      grid,
      player: { row: 3, column: 3 },
      bomb: { row: 2, column: 1, fuse: 1 },
    });
    const next = advanceFuse(state);
    assert.equal(next.grid[1][1], ".");
    assert.equal(next.message, "The blast cracks open the wall.");
  });

  it("reports a harmless explosion when nothing is destroyed", () => {
    const state = makeState({
      player: { row: 3, column: 3 },
      bomb: { row: 1, column: 1, fuse: 1 },
    });
    const next = advanceFuse(state);
    assert.equal(next.message, "The bomb explodes harmlessly.");
  });

  it("destroys slimes in the blast region on detonation", () => {
    const grid = [
      "....".split(""),
      "....".split(""),
      ".S..".split(""),
      "....".split(""),
    ];
    const state = makeState({
      grid,
      player: { row: 3, column: 3 },
      bomb: { row: 1, column: 1, fuse: 1 },
    });
    const next = advanceFuse(state);
    assert.equal(next.grid[2][1], ".");
    assert.equal(next.message, "The blast clears the slimes.");
  });

  it("reports both walls and slimes when both are destroyed", () => {
    const grid = [
      "....".split(""),
      ".X..".split(""),
      "S...".split(""),
      "....".split(""),
    ];
    const state = makeState({
      grid,
      player: { row: 3, column: 3 },
      bomb: { row: 1, column: 0, fuse: 1 },
    });
    const next = advanceFuse(state);
    assert.equal(next.grid[1][1], ".");
    assert.equal(next.grid[2][0], ".");
    assert.equal(next.message, "The blast cracks the wall and clears the slimes.");
  });

  it("decrements health by 1 when the player is caught in the blast", () => {
    const state = makeState({
      health: 3,
      player: { row: 1, column: 2 },
      bomb: { row: 1, column: 1, fuse: 1 },
    });
    const next = advanceFuse(state);
    assert.equal(next.health, 2);
    assert.equal(next.status, "playing");
    assert.equal(next.message, "The blast catches you.");
  });

  it("leaves health unchanged when the player is outside the blast", () => {
    const state = makeState({
      health: 3,
      player: { row: 3, column: 3 },
      bomb: { row: 0, column: 0, fuse: 1 },
    });
    const next = advanceFuse(state);
    assert.equal(next.health, 3);
    assert.equal(next.status, "playing");
  });

  it("sets status to lost when the blast brings health to zero", () => {
    const state = makeState({
      health: 1,
      player: { row: 1, column: 1 },
      bomb: { row: 1, column: 1, fuse: 1 },
    });
    const next = advanceFuse(state);
    assert.equal(next.health, 0);
    assert.equal(next.status, "lost");
    assert.equal(next.message, "You collapsed in the dungeon. Reset to try again.");
  });

  it("combines player hit and wall destruction messages", () => {
    const grid = [
      "....".split(""),
      ".X..".split(""),
      "....".split(""),
      "....".split(""),
    ];
    const state = makeState({
      health: 3,
      grid,
      player: { row: 2, column: 1 },
      bomb: { row: 2, column: 1, fuse: 1 },
    });
    const next = advanceFuse(state);
    assert.equal(next.health, 2);
    assert.equal(next.message, "The blast catches you and cracks the wall.");
  });
});

describe("isBombBlocking", () => {
  it("returns false when no bomb is on the grid", () => {
    assert.equal(isBombBlocking(makeState(), 1, 1), false);
  });

  it("returns true at the bomb's coordinates when the player is not there", () => {
    const state = makeState({
      bomb: { row: 2, column: 2, fuse: 3 },
      player: { row: 0, column: 0 },
    });
    assert.equal(isBombBlocking(state, 2, 2), true);
  });

  it("returns false at the bomb's coordinates while the player is standing on it", () => {
    const state = makeState({
      bomb: { row: 2, column: 2, fuse: 3 },
      player: { row: 2, column: 2 },
    });
    assert.equal(isBombBlocking(state, 2, 2), false);
  });

  it("returns false at non-bomb coordinates", () => {
    const state = makeState({
      bomb: { row: 2, column: 2, fuse: 3 },
      player: { row: 0, column: 0 },
    });
    assert.equal(isBombBlocking(state, 1, 1), false);
  });
});
