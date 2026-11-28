# makefun-turkey-run

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/jis987/makefun-turkey-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/jis987/makefun-turkey-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Feather Frenzy — The Great Turkey Escape.** Thanksgiving is coming and you are the main course. Play a very determined turkey sprinting 1,500 metres from the farmyard, through Barnyard Rush, into Kitchen Chaos, to the Freedom Forest — while the farmer chases with a carving fork, carving knives rain from the sky, and ovens wait with open flames.

Run, jump fences, dash, and duck into hay bales to break the farmer's line of sight: he hurries to your last seen spot and searches, which is your chance to slip away. Grab corn for score and golden corn to win a feather back — you have three feathers, and he wants all of them. Fully original canvas art and synthesized WebAudio sound; no assets, no network, just static files.

The code is split by job: `game/js/turkey.js` (the player), `farmer.js` (the chaser's chase/search/sulk moods), `hazards.js` (the generated field: hay, fences, puddles, corn, ovens, knives), `draw.js` (all the painting), `screens.js` (title, HUD, endings), `sound.js` (synthesized effects and music), and `main.js` conducts them.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That hands the game in (copies `game/` and `screenshots/` to the output and writes `dossier.json`). To play, serve `game/` with any static server and open `index.html` — arrows/WASD to run, Space to jump, ↓ to duck and hide, Shift to dash.

---

<sub>Entered on [make.fun](https://make.fun/?ref=zpha5r25&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
