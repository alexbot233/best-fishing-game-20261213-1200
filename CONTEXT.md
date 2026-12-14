# Driftline — contest context (best-fishing-game-20261213-1200)

This document explains how **Driftline** meets the judging criteria for Make.fun “best-fishing-game-20261213-1200” (Make the best fishing game, $100 pool). The criteria are written below exactly as provided, followed by a short paragraph for each describing how this build satisfies it.

## Judging criteria (verbatim)

1. A complete fishing game, shown in screenshots of the game itself: water, a line, a fish on the end of it, a catch that is counted, and a log or a shop that shows what the day was worth. An entry that is not a playable game loses to one that is.
2. Fun and depth: spots and times that matter, gear that changes the cast, and a catch that needs reading rather than mashing.
3. Feel and polish: a bite that reads in the frame, tension in the line, and a catch that lands with a weight you can see.
4. Look and originality: water and sky that carry the mood, fish that look like their species, and an interface that stays out of the water. Copying an existing commercial game's names, characters, art, music or levels loses to an original one.
5. Structure: source split into files with one clear job each, named for what they do.

## How Driftline meets each

1. **Complete fishing game, shown in screenshots of the game itself:** Driftline is a playable canvas game (keyboard + mouse) delivered as static files under `game/`. Screenshots show the full scene: layered river water and sky, the rod line and bobber, a hooked fish during reel-in, and UI overlays including the Catch Log and Tackle Shop/Day Ledger (showing sold count and earnings). The loop runs end-to-end: cast → wait for bite → hook → reel → land (counted in HUD and logged) → sell in shop.

2. **Fun and depth:** Three spots (Shallows, Deep Pool, Overhang) with different species tables; time of day advances through Dawn/Day/Dusk/Night (T key) that shifts bite weights; four lures (Worm, Spinner, Fly, Minnow) with species/condition preferences; and gear (rod strike window, line access to deeper spots, reel green zone width) purchased from the shop. Catching requires reading the bite and managing reel tension (not button mashing).

3. **Feel and polish:** Bites are unmistakable: bobber changes, ripple/flash cues, “!” indicator, and screen nudge. The reel minigame uses a tension bar where the player must keep the marker in a moving green zone (SPACE/mouse) — staying outside risks a snap; landing shows a celebratory panel with species and weight. Small WebAudio blips (bite, splash/noise cues, reel ticks, snap) are generated in code with a mute toggle (M).

4. **Look and originality:** Golden-hour layered parallax (sky, sun/moon, clouds, hills, reeds) with animated sine waves, glitter, and drifting fish shadows under water. Six distinct species drawings (Trout, Catfish, Pike, Sunfish, Perch, Chub) scaled by caught weight. Original names (Driftline, spots/lures/gear names) and original code/art direction; no copied commercial game assets, names, characters, music, or levels.

5. **Structure:** Source is split into focused modules under `game/src/`, each with a clear job and descriptive names: `config.js` (constants/data), `random.js` (seeded RNG), `input.js` (input state/bindings), `world.js` (game state machine, fish selection, world updates), `render.js` (scene and UI drawing), `shop.js` (shop transactions), `log.js` (catch log and summaries), `shots.js` (shot scene presets), `main.js` (bootstrap, audio, loop). `serve.ts` and `main.ts` remain at repo root for local serving and packaging.