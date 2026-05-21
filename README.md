# Demo: Skeleton Dungeon Crawler

This folder contains a tiny static browser game for the SDD talk demo.

Open `index.html` directly in a browser. No build step, server, or dependencies
are required.

The dungeon map is fixed and hand-authored in `app.js`; it is not generated
dynamically.

## How to Play

- Move with arrow keys, WASD, or the on-screen controls.
- Press `B` to drop a bomb at your feet. It detonates after 2 more moves in a
  cardinal-cross blast — clearing cracked walls (`X`) and slimes (`S`), but
  hurting you if you're caught in it. Stone walls are immune. You always carry
  one bomb, refilling the moment the last one blows.
- Collect the key.
- Reach the exit.
- Avoid slimes.
