# Browser roguelike (work in progress)

A third-person 3D browser roguelike in the spirit of Risk of Rain 2, with growth inspired by shonen anime. The player roams an open area, and each character grows in two ways: a Run Tree that gives power during one run, and a Mastery Tree that keeps the Techniques the player has mastered across runs. The twist is Summon: at any time the player can add enemies of their own choice to the stage, and more danger means more Run Points. Right now the game has five features: moving one placeholder character around a bounded stage (spec 001), a superhuman jump and double jump (spec 002), a timed Test Course in one corner of the stage (spec 003), basic combat against the first Enemy, the Brute (spec 004), and the Brute's leap, head and knockback (spec 005).

## Play online

**https://elaiwolf11-hub.github.io/agentic-course-project/** (the link works once the game is published for the first time)

Use Chrome or Edge on a computer, with a mouse and keyboard. In other browsers, pressing Ctrl and W together while you play can close the tab.

Every merge into `main` runs the tests and the build on GitHub (`.github/workflows/publish.yml`). If both pass, the new game goes online a few minutes later. If one fails, the old game stays.

**To take the game offline:** on GitHub open **Settings**, then **Pages**, then the menu next to "Your site is live at", and choose **Unpublish site**. The next merge that passes puts it online again.

## Install it

The game can sit on your computer as an app called **Spirit Warrior**, with its own icon and window. It still needs the internet: every start loads the newest game from the link.

- **Chrome or Edge** (Windows, Mac, Linux): open the link, then click the install button at the right end of the address bar. If it is not there, open the browser's menu (the three dots) and look for **Install** under the save or apps entries; the names change between browser versions.
- **Safari 17 on a Mac:** **File > Add to Dock**.
- **Firefox 143 or later on Windows:** the web app button in the address bar.
- Firefox on Mac and Linux has no install: play in the tab.

**To remove it:** in the app's window open its menu (the three dots at the top) and choose **Uninstall Spirit Warrior**, or remove it from your computer's app list like any other app.

## Requirements

- Node.js 20 or newer (developed on Node 26 with npm 11)
- A desktop browser with WebGL (Chrome is the reference)

## Run the game

```bash
npm install
npm run dev
```

Open the URL that Vite prints (usually http://localhost:5173). Click the page to capture the mouse; the same click puts the game in fullscreen and, in Chrome and Edge, locks the keyboard so shortcuts such as Ctrl+W don't close the tab. You play **Spirit Warrior**.

For developers: add `?character=test` to the address (for example http://localhost:5173/?character=test) to play the old **Test Character**, which the old checks use.

## Controls

| Input | Action |
|---|---|
| Mouse (after a click) | Turn the camera |
| W A S D | Move forward / left / back / right, relative to the camera |
| Space | Jump; press again in the air for one double jump. **Spirit Warrior** jumps about 4 m, the **Test Character** about 2.5 m |
| Shift | Dash (2 charges, each refills after about 2 seconds) |
| Left click | **Spirit Warrior:** a strike. Four clicks make the combo: a swing, a liver punch, a spinning elbow and a high kick that sends the Enemy flying. On the ground each strike holds him until it lands, but a jump, a Dash or F still works; the first three stun the Enemy for a moment |
| Right click | **Spirit Warrior:** the high side kick at once, also in the middle of the combo: it hits hardest, throws the Enemy far and ends the combo (every 1 s at most) |
| Q | **Spirit Warrior:** ki blast: a small ball of ki that flies to the crosshair and bursts at a wall or the ground |
| C (hold) | **Spirit Warrior:** charge ki while standing still on the ground (the blue bar under the health bar) |
| Ctrl (hold) | **Spirit Warrior:** show the super menu: each super's keys and ki cost |
| Ctrl + left click | **Spirit Warrior:** energy wave: a beam to the crosshair that hurts the first Enemy in its path (costs a third of the ki bar) |
| Ctrl + Space (hold) | **Spirit Warrior:** feet beam: a beam from his feet pushes him the way the camera faces, faster the longer it is held, while ki drains. It hurts Enemies the beam touches; flying into one throws it |
| F | **Spirit Warrior:** start or stop **Flight**, on the ground or in a jump. He hangs in the air, for no ki; stopping lets him fall |
| W A S D (in **Flight**) | W flies where the camera looks, up and down too; S the opposite way; A and D level to the sides |
| Space / X (hold, in **Flight**) | Fly up / fly down |
| Shift (hold, in **Flight**) | Fly fast; there is no Dash while flying |
| Left click (**Test Character**) | Punch in the direction the camera faces (10 damage, reach about 1.5 m, every 0.35 s at most) |
| Right click (**Test Character**) | Slash: a crescent flies to the crosshair (15 damage, range 20 m, every 1.5 s at most; stops at obstacles) |
| Delete | Test key: erase the Brute (a new one comes about 5 s later) |
| End | Test key: pause or resume Brute spawns ("Brute spawns: paused" shows while paused) |
| Insert | Test key: erase the **Ninja** |
| Home | Test key: pause or resume **Ninja** spawns |
| F3 | Show or hide the debug panel (speed, feet height, on ground, dash charges, position, camera direction, HP, ki, Out of Combat, and the Enemies' HP, position and state) |
| Esc | Release the mouse and leave fullscreen |

The frame-rate readout (frames per second, refreshed about every half second) is always visible in the top-left corner.

## Combat and health

- **Health:** the Character has 100 HP. The bar in the top-left corner shows its name and HP; a lighter strip behind it shows damage just taken and shrinks down to the bar.
- **Out of Combat:** 15 seconds after the last damage dealt or taken, the Character is Out of Combat and heals 5 HP per second up to 100. Dealing or taking damage stops the healing; attacks that hit nothing do not.
- **Run over:** at 0 HP, "Run over" shows for 2 seconds. Then the Character starts again at the start point with full health, and the Brute comes back at a new spot (unless spawns are paused). The best course time is kept.
- **The Brute:** a big purple stickman with 300 HP and a health bar over its head. It spawns at a random open spot at least 15 m away and walks straight at the Character, jumping (about 4 m) over whatever blocks it. Its strike does 25 damage after a visible wind-up (its arm rises and glows) of about 0.6 s; step away to dodge it. Its landing makes a shockwave ring: 10 damage and a push within 3 m. If it cannot reach the Character for about 4 seconds, it walks back to its spawn spot. When defeated it disappears and a new one comes about 5 seconds later.

## The Brute's leap, head and knockback (spec 005)

- **Solid bodies:** the Brute and the Character never pass through each other. If the Brute walks off a box onto you, it slides off beside you (no damage). Known issue: beside a box face it can stay standing on your head; walk out from under it (see `docs/unfinished.md`).
- **The leap:** when you are about 5 to 15 m away, the Brute crouches for about 0.3 s and leaps at you in one arc that peaks a bit above 4 m. It aims where you stand at take-off, or where you would land if you are in the air, and does not steer in the air: move after take-off to dodge it. It waits about 8 s between leaps, and never leaps when a box or platform is in the way of the arc.
- **The landing:** a leap landing makes the same shockwave ring as a jump landing (10 damage and a push within about 3 m). A box between you and the landing blocks it. If it lands on you, you are pinned for about 0.2 s, then thrown about 4 m with the same 10 damage.
- **Its head:** you can stand on its head to dodge it. It stops moving at once, notices you after about 1 s, then winds up a reach-up punch (0.6 s, 25 damage) that throws you about 12 m. Jump off during the wind-up to avoid it.
- **Knockback:** its strike throws you about 8 m. The F3 panel shows its state, including "leaping" and "noticing".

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

## Spirit Warrior's 3D model

The game opens with it. `?model=stickman` in the address shows the Stickman instead: a plain figure for trying out the game's logic. The model is two files in `public/models/`: the body with its bones (`spirit-warrior.glb`), and the moves (`spirit-warrior-moves.glb`).

To use another body:

1. Its bones must have the same names and the same resting pose. Other bones first need renaming, or new moves.
2. Put it in the place of `public/models/spirit-warrior.glb`. No code and no moves change. The game scales it to 1.8 m and puts its feet on the ground.
3. Run `npm test`: `tests/model-files.test.ts` checks its size, its feet, its fists and its chin.

A body that lacks a bone the moves need shows the "The game didn't load" screen. `scripts/pack-rigged-model.mjs` makes both files from a rigged `.fbx`; its first lines say how.

## Project layout

- `src/sim/`: game simulation in plain TypeScript (no three.js): movement, jump, dash, the Rapier world, combat and health. Movement numbers are in `src/sim/config.ts`, the Character's combat numbers in `src/sim/combatConfig.ts`, and the Brute's in `src/sim/enemies/bruteTuning.ts`.
- `src/render/` and `src/main.ts`: three.js drawing, camera, keyboard and mouse input, the game loop.
- `tests/`: Vitest tests for the simulation.
- `docs/specs/`: feature specifications. `docs/adr/`: decision records. `docs/log.md`: the project log. `docs/framing.md`: the problem statement and definition of done. `GLOSSARY.md`: the project's terms.
