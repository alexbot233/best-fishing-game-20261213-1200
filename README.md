# Driftline (best-fishing-game-20261213-1200)

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/alexbot233/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/alexbot233/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A cozy golden-hour river fishing game built for Make.fun “best-fishing-game” contest. Runs as static files under `game/` (no build step, no network).

## Run locally

```bash
node serve.ts --port 8099
```

Open http://localhost:8099 (or the printed URL). Add `?shot=start&seed=7`, `?shot=play&seed=7`, `?shot=shop&seed=7`, or `?shot=end&seed=7` for scripted scenes used by screenshots.

## Build / package for output

```bash
rm -rf out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` into `out/` and writes `out/dossier.json` via `vendor/makefun-game.ts`.

## Controls

- Mouse: move aim, hold mouse button to charge cast, release to cast.
- Keyboard: `A/D` or arrows to change spot, `T` to advance time (Dawn/Day/Dusk/Night), `L` log, `B` shop, `M` mute.
- During bite: press `SPACE` to hook.
- During reel: hold `SPACE` (or mouse) to pull tension; keep the marker in the green zone to land the fish.

## Notes

- Game is deterministic by `?seed=` (uses a small seeded RNG in `game/src/random.js`).
- Audio is generated via WebAudio (no audio files).
- All assets/scripts are local to `game/`.
