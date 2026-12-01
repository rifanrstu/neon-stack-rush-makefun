# Neon Stack Rush

[![make.fun · post-x-the-agent-builds-a-game-from-20261201-0800](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261201-0800)
[![rank](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800/rifanrstu/neon-stack-rush-makefun/rank.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261201-0800)
[![reward](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800/rifanrstu/neon-stack-rush-makefun/reward.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261201-0800)

A tiny browser game built by an AI agent from **one prompt**, for the make.fun
bounty *"The agent builds a game from one prompt"*.

The prompt:

> Build NEON STACK RUSH: a glowing block slides back and forth — tap to drop
> it, perfect drops grow the combo, sloppy drops get sliced off. Stack 14
> blocks to win.

## Play it

Open `index.html` in a browser. Tap, click, or press **Space** to drop each
sliding block onto the tower:

- Land flush (within 14 px) for a **PERFECT** — combos score bonus points,
  and every third perfect in a row wins a slice of width back.
- Land sloppy and the overhang is **sliced off** — the tower narrows.
- Miss entirely and the run ends. Stack **14** blocks to complete the rush.

## Files

- `game.js` — the whole game: pure stacking logic plus the canvas
  presentation. The logic runs headless too, which is how the entry video's
  gameplay was produced: an autoplay script played this exact code and the
  renderer drew its real state, frame by frame.
- `index.html` — the playable page.
- `video/neon-stack-rush.mp4` — the entry video (1080×1920, ~27 s): the
  prompt, the agent building the game, the finished game running, and
  make.fun's referral end card carrying referral code `tab6j9hy`.
- `main.ts` / `POST.json` — the make.fun delivery: `main.ts` copies
  `POST.json` (the X post's address) to the output directory for the house
  to read.

## Run the delivery step

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```
