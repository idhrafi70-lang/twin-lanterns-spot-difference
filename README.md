# Twin Lanterns — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/idhrafi70-lang/twin-lanterns-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/idhrafi70-lang/twin-lanterns-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

An entry for the [make.fun spot the difference bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

Nine hand-painted scenes — a lantern market, a harbor at dawn, an alpine
cabin, a desert oasis, a rainy bookshop street, a coral cove, a balloon
valley, a panda garden and a night train. Each scene is shown twice, side
by side, with seeded differences hiding in the twin picture. Three
difficulty modes change the hunt: Cozy (6 differences, 5 hints, 3:00),
Classic (8, 3 hints, 2:30) and Expert (all 9, 2 hints, 2:00). Click a
difference in either picture before the lantern timer burns down: green
rings mark what you found, a big counter shows how many remain, combos
multiply your score, wrong clicks cost 3 seconds, and a magnifying lens
zooms into either picture. Keyboard play is built in (arrows + Enter,
Tab switches picture, H hint, Z lens, D difficulty, P pause, M mute,
1–9 scenes). Stars per scene are saved between visits.

Everything is original and procedural: the art is drawn in code on a canvas,
the sounds are synthesized with WebAudio, and the game runs fully offline
from static files with no network request.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` in a desktop browser.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.

## Layout

- `game/index.html` — the page
- `game/src/scenes.js` — the nine scene painters and their differences
- `game/src/main.js` — game state, HUD, input, lens, hints, overlays
- `game/src/audio.js` — synthesized sound effects
- `screenshots/` — real renders of the game (`shots.json` lists the shot URLs)
- `vendor/makefun-game.ts` — the kit library, unchanged

MIT licensed; see `LICENSE`.
