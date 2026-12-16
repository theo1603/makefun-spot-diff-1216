# Lantern Row — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/theo1603/makefun-spot-diff-1216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/theo1603/makefun-spot-diff-1216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Six night-market stalls were each painted twice — and one copy of every stall
is lying. Hunt the differences between the stall and its twin before the
market clock runs out: a lantern stall, a noodle cart, a toy kiosk, a fruit
and flower stand, a tea corner, and a rooftop fireworks finale. 7 to 10
differences per stall, three hint lanterns, streak scoring, stars per stall,
and wrong clicks that cost five seconds. Every picture is drawn by the game's
own canvas code and every sound is synthesized with WebAudio — no assets, no
network.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser.

- Click a difference in either picture (or move the ring with the arrow keys,
  Tab to switch pictures, Enter to mark).
- `H` spends a hint lantern, `R` restarts the stall, `M` toggles sound,
  `Esc` returns to the stall list, `1`–`6` picks a stall from the menu.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` via
`vendor/makefun-game.ts`.

## Layout

- `game/index.html` + `game/style.css` — page shell and HUD
- `game/src/art.js` — the drawing brushes (lanterns, crates, kites, …)
- `game/src/scenes.js` — the six stalls and where each twin lies
- `game/src/game.js` — state, input, timer, markers, overlays
- `game/src/audio.js` — synthesized WebAudio sounds

MIT licensed; see `LICENSE`.
