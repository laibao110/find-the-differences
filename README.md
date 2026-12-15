# find-the-differences

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/laibao110/find-the-differences/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/laibao110/find-the-differences/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Second Glance** — a complete, original spot-the-difference game that
plays offline in a desktop browser from its own static files: no
network requests, no dependencies.

![Second Glance gameplay](screenshots/1-village.jpg)

## How to play

Open `game/index.html` in Chrome (or any desktop browser).

- Two near-identical pictures sit side by side. Click every place
  they differ — in either picture. Found differences are ringed in
  green on both pictures, and the HUD counts how many remain.
- Six scenes (Sunny Village, Birthday Party, Moonlit Castle, City
  Street, Harbour Morning, Autumn Forest), 5–7 differences each:
  swapped, vanished and resized items, harder as you go.
- A wrong click costs 5 seconds. Finds in a row build a combo worth
  25 extra points each; finishing a scene pays a time bonus.
- Three hints per scene ring one hiding difference for −50 points.
- Keyboard play: arrow keys move the white cursor, Enter marks it,
  H takes a hint. Best score is kept in `localStorage`.

## Layout

- `main.ts` — Node 22 entry point; copies the game to the output
  directory and writes `dossier.json`.
- `game/index.html` — page, styles and HUD.
- `game/src/scenes.js` — the six scenes and their differences.
- `game/src/render.js` — painting a picture and its markers.
- `game/src/game.js` — state, input, timer, hints and scoring.
- `screenshots/` — real renders of the game's own code mid-play.
- `vendor/makefun-game.ts` — copied unchanged from the bounty kit.

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=bao-lai&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
