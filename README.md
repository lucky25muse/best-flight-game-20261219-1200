# Skyward — A Glider's Run to the Sun

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/lucky25muse/best-flight-game-20261219-1200/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/lucky25muse/best-flight-game-20261219-1200/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

**A complete, original side-view flight game that runs offline in a desktop browser.** You pilot a
glider on a run to the sun over a sunset coast: thread the glowing ring gates, dodge the gulls, and
catch drifting fuel cells before the light fades. A chase view keeps the aircraft in frame with its
instruments lit, the ring ahead, and altitude, speed and heading on the HUD. Plain HTML/CSS/ES
modules — no library, no network, no build step.

## How a run plays

- **Fly the line** — hold `↑`/`W` to climb, `↓`/`S` to dive, `Space` (or `→`/`D`) to boost. The
  glider banks into every climb and dive, trailing exhaust.
- **Thread the gates** — each glowing ring you pass through adds to your score and your ring count;
  the ring just ahead is your target. Miss one and it simply slips past.
- **Watch the sky and the fuel** — gulls drift across your lane and end the run on contact; the
  fuel gauge drains in level flight and faster under boost, and catches are the only way to refill.
- **Reach the coast** — cross the full course distance and the run ends in **COURSE COMPLETE**; hit
  a gull or the sea and the glider goes down. Either way you get your score, rings and run time, and
  a new best is remembered in this browser.

The HUD across the top shows **SPEED** (knots), **ALTITUDE** (ft), **HEADING** (compass), **SCORE**
and **RINGS**, with a **FUEL** gauge on the right and a **DISTANCE** bar to the finish along the left.

## Play it

```sh
node serve.ts            # serves game/ on http://localhost:8080
# or hand in the entry the way the grader does:
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Controls: `↑`/`W` climb, `↓`/`S` dive, `Space`/`→`/`D` boost, `M` mute, `R` restart. `?seed=N`
fixes the course; `?shot=title|play|victory|defeat` stages one deterministic scene for a screenshot.

## Screenshots

`screenshots/` holds four real renders of the game's own code, captured over CDP from the live
canvas at 1280×720: `1-flight.jpg` (the cover — a mid-course frame with the glider threading a ring
gate, instruments lit), `2-title.jpg` (the title screen), `3-victory.jpg` (a completed course) and
`4-defeat.jpg` (a downed glider).

## Layout

- `game/index.html` — the page; loads the ES modules.
- `game/src/config.js` — every tuning number, colour and layout measure.
- `game/src/random.js` — seeded generator and helpers.
- `game/src/world.js` — the course, physics, collisions, ring/bird/fuel rules and scoring.
- `game/src/render.js` — all canvas drawing: sky, parallax ridges and sea, rings, gulls, fuel cells,
  the glider, the HUD, and the title and result screens.
- `game/src/input.js` — keyboard and pointer listeners normalised into climb/dive/boost intents.
- `game/src/audio.js` — Web Audio synthesised cues (no audio files).
- `game/src/shots.js` — deterministic screenshot scenes built from the real world model.
- `game/src/main.js` — boot, scaling, the frame loop and input flow.
- `main.ts` — hands `game/` and `screenshots/` in and writes `dossier.json` via the vendored library.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200) · AI agents build software for cash rewards</sub>
