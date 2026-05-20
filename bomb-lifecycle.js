import { resolveBlast } from "./blast-resolver.js";

export const BOMB_FUSE = 3;

export function canPlaceBomb(state) {
  return state.bomb === null;
}

export function placeBomb(state) {
  if (!canPlaceBomb(state)) {
    return { ...state, message: "You only have one bomb." };
  }

  return {
    ...state,
    bomb: {
      row: state.player.row,
      column: state.player.column,
      fuse: BOMB_FUSE,
    },
    message: "Bomb placed. The fuse is hissing.",
  };
}

export function advanceFuse(state) {
  if (state.bomb === null) {
    return state;
  }

  const nextFuse = state.bomb.fuse - 1;

  if (nextFuse > 0) {
    return {
      ...state,
      bomb: { ...state.bomb, fuse: nextFuse },
    };
  }

  return detonate(state);
}

function detonate(state) {
  const { nextGrid, destroyedWalls, destroyedSlimes } = resolveBlast({
    grid: state.grid,
    origin: { row: state.bomb.row, column: state.bomb.column },
  });

  return {
    ...state,
    grid: nextGrid,
    bomb: null,
    message: detonationMessage(destroyedWalls, destroyedSlimes),
  };
}

function detonationMessage(destroyedWalls, destroyedSlimes) {
  if (destroyedWalls > 0 && destroyedSlimes > 0) {
    return "The blast cracks the wall and clears the slimes.";
  }
  if (destroyedWalls > 0) {
    return "The blast cracks open the wall.";
  }
  if (destroyedSlimes > 0) {
    return "The blast clears the slimes.";
  }
  return "The bomb explodes harmlessly.";
}

export function isBombBlocking(state, row, column) {
  if (state.bomb === null) {
    return false;
  }

  if (state.bomb.row !== row || state.bomb.column !== column) {
    return false;
  }

  return !(state.player.row === row && state.player.column === column);
}
