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
  const { nextGrid, destroyedCount } = resolveBlast({
    grid: state.grid,
    origin: { row: state.bomb.row, column: state.bomb.column },
  });

  const message =
    destroyedCount > 0
      ? "The blast cracks open the wall."
      : "The bomb explodes harmlessly.";

  return {
    ...state,
    grid: nextGrid,
    bomb: null,
    message,
  };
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
