[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/competitions/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Zikri167/makefun-turkey-run-game-02/rank.svg)](https://make.fun/competitions/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Zikri167/makefun-turkey-run-game-02/reward.svg)](https://make.fun/competitions/turkey-run-game-01)

# Gobble Dash — The Great Turkey Escape

A complete original turkey escape game for the [turkey-run-game-01 bounty on make.fun](https://make.fun/competitions/turkey-run-game-01). Thanksgiving is coming and the farmer is coming faster: run the farmyard, slip through the barn, dodge the ovens and the carving knives in the kitchen, and reach the forest gate 1200 m away.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server). No network, no build step, no libraries — all art is drawn on canvas and all sound is synthesized with WebAudio.

- **SPACE / click** — jump (hold for a higher jump)
- **DOWN** — slide under the swinging carving knives
- **H** — hide in a haystack when the farmer closes in
- **SHIFT** — chili dash (bursts ahead and opens the gap)
- **P** — pause, **M** — mute, **R** — restart

## The game

- **The farmer chases you.** Every stumble lets him gain; clean running, corn and golden feathers open the gap again. If he catches you, dinner is served.
- **Three stages that get harder:** the farmyard (fences, hay bales, mud puddles, rolling pumpkins), the barn (crates, pitchforks), the kitchen (hot ovens, swinging carving knives, bubbling pots).
- **Hiding is a real choice:** duck into a haystack and the farmer stops to search — then slips past.
- **Full game flow:** title screen, run with a HUD (score, distance, hearts, corn, farmer-gap meter, dash/hide readiness), stage banners, caught and escaped end screens with stats and restart, plus a saved best distance.
- **Feedback everywhere:** screen shake and a stumble on hits, a "!" alarm and "SPOTTED!" warning when the farmer closes in, "HIDDEN!" when a hide works, floating score texts, and synthesized gobbles, pings and fanfares.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `game/index.html` — the page shell.
- `game/src/config.js` — tuning, palette and stage definitions.
- `game/src/audio.js` — synthesized WebAudio sounds.
- `game/src/input.js` — keyboard, mouse and touch input.
- `game/src/turkey.js` — the turkey: physics and its hand-drawn look.
- `game/src/farmer.js` — the farmer: chase and search behaviour.
- `game/src/world.js` — obstacles, pickups, haystacks, spawning and collisions.
- `game/src/render.js` — scenery, HUD, title, caught and escaped screens.
- `game/src/main.js` — boot, game loop and state machine.
- `screenshots/` — real renders of the game's own code: title, farmyard run, kitchen run, escaped ending.

Play-tested end to end in headless Chromium: title → run through all three stages → escaped at 1200 m, restart works, and a no-input run ends caught — the farmer, the gap meter and the hearts all work.

## License

MIT — see `LICENSE`.
