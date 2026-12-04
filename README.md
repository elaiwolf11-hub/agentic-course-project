# Browser roguelike (work in progress)

A third-person 3D browser roguelike in the spirit of Risk of Rain 2, with growth inspired by shonen anime. The player roams an open area, and each character grows in two ways: a Run Tree that gives power during one run, and a Mastery Tree that keeps the Techniques the player has mastered across runs. The twist is Summon: at any time the player can add enemies of their own choice to the stage, and more danger means more Run Points. Right now the game has four features: moving one placeholder character around a bounded stage (spec 001), a superhuman jump and double jump (spec 002), a timed Test Course in one corner of the stage (spec 003), and basic combat against the first Enemy, the Brute (spec 004).

## Requirements

- Node.js 20 or newer (developed on Node 26 with npm 11)
- A desktop browser with WebGL (Chrome is the reference)

## Run the game

```bash
npm install
npm run dev
```

Open the URL that Vite prints (usually http://localhost:5173). Click the page to capture the mouse.

## Controls

| Input | Action |
|---|---|
| Mouse (after a click) | Turn the camera |
| W A S D | Move forward / left / back / right, relative to the camera |
| Space | Jump (about 2.5 m); press again in the air for one double jump |
| Shift | Dash (2 charges, each refills after about 2 seconds) |
| Left click | Punch in the direction the camera faces (10 damage, reach about 1.5 m, every 0.35 s at most) |
| Right click | Slash: a crescent flies to the crosshair (15 damage, range 20 m, every 1.5 s at most; stops at obstacles) |
| Delete | Test key: erase the Brute (a new one comes about 5 s later) |
| End | Test key: pause or resume Brute spawns ("Brute spawns: paused" shows while paused) |
| F3 | Show or hide the debug panel (speed, feet height, on ground, dash charges, position, camera direction, HP, Out of Combat, and the Brute's HP, position and state) |
| Esc | Release the mouse |

The frame-rate readout (frames per second, refreshed about every half second) is always visible in the top-left corner.

## Combat and health

- **Health:** the Character has 100 HP. The bar in the top-left corner shows its name and HP; a lighter strip behind it shows damage just taken and shrinks down to the bar.
- **Out of Combat:** 15 seconds after the last damage dealt or taken, the Character is Out of Combat and heals 5 HP per second up to 100. Dealing or taking damage stops the healing; attacks that hit nothing do not.
- **Run over:** at 0 HP, "Run over" shows for 2 seconds. Then the Character starts again at the start point with full health, and the Brute comes back at a new spot (unless spawns are paused). The best course time is kept.
- **The Brute:** a big purple stickman with 300 HP and a health bar over its head. It spawns at a random open spot at least 15 m away and walks straight at the Character, jumping (about 4 m) over whatever blocks it. Its strike does 25 damage after a visible wind-up (its arm rises and glows) of about 0.6 s; step away to dodge it. Its landing makes a shockwave ring: 10 damage and a push within 3 m. If it cannot reach the Character for about 4 seconds, it walks back to its spawn spot. When defeated it disappears and a new one comes about 5 seconds later.

## Test Course

A parkour course of 10 platforms stands in one corner of the stage, with three coloured pads (Pressure Plates) on it. Step onto a pad to use it:

| Pad | Where | What it does |
|---|---|---|
| Green | On the ground next to the first platform | Starts the timer from 0.00. Stepping onto it again restarts the run. |
| Yellow | On top of the last, highest platform | Stops the timer. A faster time than your best becomes the new best. |
| Red | On the ground, a few metres from the green pad | Clears your saved best time. A running timer keeps counting. |

The timer is at the top centre of the screen, with your best time below it. The best time is saved in the browser, so it is still there after a reload. Shortcuts are allowed.

## Tests and checks

```bash
npm test            # Vitest: the movement rules run on the real Rapier physics, no browser needed
npm run typecheck   # TypeScript strict check
npm run build       # typecheck + production build into dist/
```

`init.ps1` (Windows PowerShell) or `init.sh` (bash) does everything in one go: install, test, build, and a smoke test that serves the built page and checks it responds.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File init.ps1
```

## Project layout

- `src/sim/`: game simulation in plain TypeScript (no three.js): movement, jump, dash, the Rapier world, combat and health. Movement numbers are in `src/sim/config.ts`, the Character's combat numbers in `src/sim/combatConfig.ts`, and the Brute's in `src/sim/enemies/bruteTuning.ts`.
- `src/render/` and `src/main.ts`: three.js drawing, camera, keyboard and mouse input, the game loop.
- `tests/`: Vitest tests for the simulation.
- `docs/specs/`: feature specifications. `docs/adr/`: decision records. `docs/log.md`: the project log. `docs/framing.md`: the problem statement and definition of done. `GLOSSARY.md`: the project's terms.
