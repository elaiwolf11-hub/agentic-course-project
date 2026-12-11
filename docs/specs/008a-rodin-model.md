# 008a: Spirit Warrior's Rodin model, static, behind a switch
Version 1 (2026-12-11): first version. Part 1 of the 5-part model split the user approved on 2026-12-11 (2: skeleton with idle and walk; 3: flight; 4: punch and wind-up; 5: crouch, punch-up, flinch, pressed, and the model becomes the default). Waits on the user's OK.

Builds on [007a-0](007a-0-spirit-warrior.md) (**Spirit Warrior**) and [004](004-combat-brute.md) items 9 and 21 (the stickman, built so a real model can replace it). Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why
**Spirit Warrior** should look like a real fighter, not a stickman. Part 1 puts one real 3D model, made in Rodin, into the game, so the user sees its size, look and limits before the camera update is planned around it. The model has no bones yet, so it stays behind a switch and the stickman stays the default.

## Behaviour
1. **The switch shows the model.** The player opens the game with `?model=rodin` in the address. **Spirit Warrior** is drawn as the Rodin model instead of the stickman: as tall as the stickman, feet on the ground where the stickman's feet are, facing the way the stickman faces, and casting a shadow. The model turns with him, and it tilts and squashes as the whole figure does today: lying along the flight while the feet beam flies him, squashed in the crouch before a leap and when pinned under the **Brute**. It holds one still pose: arms and legs do not swing, punch or reach.
2. **Without the switch, nothing changes.** The player opens the game as before: **Spirit Warrior** is the stickman with every pose (walk, superman flight, punch, wind-up, flinch, pressed). The **Test Character**, the **Brute** and the **Ninja** look as before, with or without the switch.
3. **The model changes only the look.** With the switch on, the game plays exactly as without it: the same hit box, fist reach, beam start points, damage, speeds and **Enemy** behaviour. If the model file cannot load, the game keeps the stickman and plays on.

## Acceptance criteria
1. With `?model=rodin`, **Spirit Warrior** is the Rodin model, not the stickman: no stickman part shows.
2. With `?model=rodin`, the model's top and bottom match the stickman's to within 5 cm (the bottom on the ground when he stands), and its face points the way the stickman's visor points, while walking in each direction and after turning the camera.
3. With `?model=rodin`, the model casts a ground shadow, turns with **Spirit Warrior**, lies along the flight while the feet beam flies him, and squashes in the crouch before a leap.
4. Without the switch, every old check passes, and **Spirit Warrior** looks as in 007d.
5. With `?model=rodin`, the same inputs give the same hits, damage and positions as without it (a punch at a **Brute** in reach still lands; the feet beam still starts at his feet).
6. With `?model=rodin` and the model file missing, the stickman shows and the game plays on.

## Numbers
| What | Value | Whose |
|---|---|---|
| Model height | the stickman's full height, 1.8 m | User (the split: "same size as the stickman") |
| Model facing | the stickman's facing (its visor side, -z in the figure) | User (the split: "same facing") |
| Height match tolerance | 5 cm | Tuning |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting
value: check the behaviour a player would notice (for example "clearly faster than
running"), never a band around the number.

## Readings (settled now, so the checks and the build agree)
1. **"Same size"** is height: the model is scaled so its height equals the stickman's 1.8 m and its feet sit where the stickman's feet are. Its width and depth follow the model's own proportions.
2. **"Same facing"** is the front of the model's face and chest, pointing where the stickman's white visor points.
3. **The still pose is expected.** Arms and legs do not move in part 1, so a punch, a wind-up, the superman arms or a flinch show no limb motion with the switch on. That is not a fail; parts 2-5 add them. Whole-body moves (turning, the flight tilt, the crouch and pressed squash) do show.
4. **The switch** is the address option `model=rodin`, read once when the page loads, like `character=` (007a-0) and `debug=1` (007a-4). Any other value, or none, is the stickman. With `character=test`, the **Test Character** stays the stickman even with `model=rodin`.
5. **Only the look changes.** The figure keeps the stickman's place in the game: its centre, turning and whole-body tilt and squash come from the same code. The model is drawn in the stickman's place, and the stickman's parts are hidden.
6. **The model file** is one `.glb` committed in the repo (under `public/models/`), so the public game and the tester load the same file.
7. **Before the real model is in,** the build is tested with a small stand-in model. The tester verifies only after the real Rodin model is committed.
8. **A failed load** keeps the stickman and writes one warning to the browser console.

## Out of scope
- Bones, idle, walk, flight, punch and every other pose (parts 2-5).
- The model as the default (part 5).
- Move effects, the **Brute**, the **Ninja** and the camera.
- Any change to the hit box, fist, beam start points or game logic.
