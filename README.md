# Demo: Skeleton Dungeon Crawler

This folder contains a tiny static browser game for the SDD talk demo.

Open `index.html` directly in a browser. No build step, server, or dependencies
are required.

The dungeon map is fixed and hand-authored in `app.js`; it is not generated
dynamically.

## How to Play

- Move with arrow keys, WASD, or the on-screen controls.
- Collect the key.
- Reach the exit.
- Avoid slimes.

## Demo Baseline

This is the starting point for the live demo. It intentionally does not include
the bomb feature yet.

There is one planted pre-existing bug for the sidequest workflow:

> The player can win by reaching the exit without collecting the key.

Do not fix that bug in the baseline. The demo plan uses it to show how to capture
an unrelated issue and hand it off to parallel work.

## Talk Script

Use `plan.md` for the live demo plan, worktree snippets, prompts, and sidequest
bug handoff template.
