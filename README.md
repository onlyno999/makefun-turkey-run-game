[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/onlyno999/makefun-turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/onlyno999/makefun-turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Turkey Trot — The Great Thanksgiving Escape

A complete, original turkey escape game for make.fun's `turkey-run-game-01`
bounty. It runs offline in a desktop browser from static files, played with
keyboard and mouse.

You are a turkey on Thanksgiving morning. The farmer is right behind you,
the oven is already warm, and the carving knife is out. Run 1000 metres —
from the farmyard, through the barn, across the kitchen — and get away.

This entry was built for the [turkey-run-game-01 bounty on make.fun](https://make.fun/bounty/turkey-run-game-01).

## How to play

- **SPACE / click** — jump
- **↓** — duck (under the hanging pots)
- **SHIFT / X** — dash (pulls away from the farmer, short cooldown)
- **R** — restart from an end screen · **M** — mute

Jump the fences, hay bales and pumpkins. Duck under the hanging pots in the
kitchen. Mind the falling carving knives — their shadows warn you where they
will land. Grab corn (+10) and golden feathers (+50). Stumble and the farmer
gains on you; lose all three hearts — or let him close the gap — and you are
caught. Reach 1000m and you escape.

## What is in the game

- Title screen, a run in play with a HUD (score, distance, lives, stage,
  farmer-danger meter, dash cooldown), and end screens for caught and
  escaped, each with a restart.
- Three stages that get faster and busier: the farmyard, the barn, the
  kitchen.
- Original art drawn on the canvas (no image files) and synthesized WebAudio
  sounds (no audio files): gobbles, pickups, stumbles, a caught lament and
  an escape fanfare.
- Deterministic screenshot scenes: `?shot=start|play|kitchen|caught&seed=1`
  freezes a real render of the game's own code for the entry's screenshots.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Enter it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the kit's vendored `vendor/makefun-game.ts`.

Referral: `q3x6s4nv`
