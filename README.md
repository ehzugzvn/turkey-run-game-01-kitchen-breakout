# Kitchen Breakout — a turkey escape game

[![Make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/ehzugzvn/turkey-run-game-01-kitchen-breakout/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/ehzugzvn/turkey-run-game-01-kitchen-breakout/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A turkey escapes Thanksgiving dinner in a dense side-view action runner: sprint
from the farmyard, through the barn, into the kitchen — then out to the woods —
while the farmer chases, lunges, searches the haystacks and corners you.

## How to play

- **Space / Up** — jump (over the glowing oven)
- **Down (hold)** — duck under the carving knife, or hide in a haystack when near one
- **Shift** — dash (short cooldown; the HUD shows DASH READY)
- **P** — pause, **M** — mute, **R / Enter** — restart

Grab corn for +50 (combos multiply it), dodge close for NEAR MISS +25, and watch
the farmer's state label: CHASING, SEARCHING, LUNGING, CORNERED. You have 3
lives and 600 m to the woods.

## Structure

Vanilla canvas JavaScript only — no libraries, no network, no audio files
(WebAudio synth sounds). One job per file:

- `game/src/config.js` — tuning numbers, stage palettes
- `game/src/random.js` — seeded random (reproducible runs)
- `game/src/input.js` — keyboard + touch input
- `game/src/audio.js` — WebAudio synth sounds
- `game/src/turkey.js` — TurkeyPlayer (jump / dash / hide)
- `game/src/farmer.js` — FarmerAI (chase / search / lunge / corner)
- `game/src/hazards.js` — OvenGap, CarvingKnife, PotThrow, corn, haystacks
- `game/src/stages.js` — Farmyard → Barn → Kitchen progression
- `game/src/hud.js` — HUD bar, lives, combo, popups
- `game/src/render.js` — all canvas drawing
- `game/src/shots.js` — deterministic `?shot=` screenshot states
- `game/src/game.js` — state machine (title / play / paused / caught / escaped)
- `game/src/main.js` — boot and the fixed-step loop

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

## Screenshots

Four real renders of the game's own code at deterministic `?shot=` states
(`shots.json` lists them): `1-play.jpg` is the dense kitchen cover — turkey
mid-leap, farmer lunging, oven, knife, pot telegraph and the full HUD;
`2-title.jpg`, `3-caught.jpg` and `4-escaped.jpg` show the other screens.

## Build the entry

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
