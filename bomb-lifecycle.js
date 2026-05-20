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
  const result = resolveBlast({
    grid: state.grid,
    origin: { row: state.bomb.row, column: state.bomb.column },
    player: { row: state.player.row, column: state.player.column },
  });

  let nextHealth = state.health;
  let nextStatus = state.status;

  if (result.playerHit) {
    nextHealth = state.health - 1;
    if (nextHealth <= 0) {
      nextStatus = "lost";
    }
  }

  return {
    ...state,
    grid: result.nextGrid,
    bomb: null,
    health: nextHealth,
    status: nextStatus,
    message: detonationMessage(result, nextStatus),
  };
}

function detonationMessage(result, status) {
  if (status === "lost") {
    return "You collapsed in the dungeon. Reset to try again.";
  }

  if (result.playerHit) {
    if (result.destroyedWalls > 0 && result.destroyedSlimes > 0) {
      return "The blast catches you, cracks the wall, and clears the slimes.";
    }
    if (result.destroyedWalls > 0) {
      return "The blast catches you and cracks the wall.";
    }
    if (result.destroyedSlimes > 0) {
      return "The blast catches you and clears the slimes.";
    }
    return "The blast catches you.";
  }

  if (result.destroyedWalls > 0 && result.destroyedSlimes > 0) {
    return "The blast cracks the wall and clears the slimes.";
  }
  if (result.destroyedWalls > 0) {
    return "The blast cracks open the wall.";
  }
  if (result.destroyedSlimes > 0) {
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
