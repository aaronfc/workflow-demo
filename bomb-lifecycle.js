(function (global) {
  function canPlaceBomb(state) {
    return state.bomb === null;
  }

  function placeBomb(state) {
    return {
      ...state,
      bomb: { row: state.player.row, column: state.player.column, fuse: 2 },
    };
  }

  function advanceFuse(state) {
    if (state.bomb === null) {
      return { state, detonated: false };
    }
    const nextFuse = state.bomb.fuse - 1;
    return {
      state: { ...state, bomb: { ...state.bomb, fuse: nextFuse } },
      detonated: nextFuse <= 0,
    };
  }

  function isBombBlocking(state, row, column) {
    if (state.bomb === null) {
      return false;
    }
    if (state.bomb.row !== row || state.bomb.column !== column) {
      return false;
    }
    return state.player.row !== row || state.player.column !== column;
  }

  const api = { canPlaceBomb, placeBomb, advanceFuse, isBombBlocking };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    global.BombLifecycle = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
