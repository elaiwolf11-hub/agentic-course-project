# 007a-4: debug hooks to set up a scene
Version 4 (2026-12-09): the user's rulings on the 3 INCOMPLETE checks of verify round 1 (section "Verify rulings"). v3 (2026-12-09): the user's rulings on the 16 lines the tester found could be read two ways (section "Wording rulings"). v2 (2026-12-09): approved by the user, with the 007b ruling (reading 8); the last F3 lines named in order (reading 6), "in front" defined (reading 9), the finish platform's height given in F3 units, and the full `held: no` lines. v1: first version.

Asked for by the user in Run 113 (`docs/log.md`): the tester's "cheats" are **debug hooks** behind `?debug=1`, called from the tester's browser script, chosen over cheat keys. They let the tester set the scenes that spec [007a](007a-spirit-warrior-moves.md) v4 lists under "Delayed checks". Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

**The first of two slices.** All the delayed scenes need more than 3 behaviours, so the hooks come in two slices, built in this order:
1. **007a-4 (this spec): place and hold.** Put the **Character** anywhere and aim the camera; put a **Brute** or a **Ninja** in front of it and hold it calm. This sets most delayed scenes: the whole **Ninja** side at arm's length, the 5-blow chain on a **Brute**, point blank, a second knock-away while the **Enemy** still flies, the 13 m finish platform, the **Brute**'s head, a finisher into a wall, and the sky and ground screenshots.
2. **007a-5 (next spec): force a state.** Put the **Ninja** on its wall-run, its grapple or into hiding, and have the **Brute** pin the **Character**. These are the delayed scenes left after 007a-4.

After both, the tester re-runs 007a's delayed checks.

## Why
The player gets nothing new: without `?debug=1` the game is exactly as before. The tester can set a scene in one call instead of hoping play brings it, so 007a's delayed checks and 007b's supers can be checked at all.

## Behaviour
1. **Hooks only with `?debug=1`.** The tester opens the game with `?debug=1` (alone, or with the **Test Character** as `?character=test&debug=1`). The page then has a `window.debugHooks` object, and the F3 panel ends with the debug lines (reading 6). Opened without it, there is no such object and no such line.
2. **Place the Character and aim.** From its browser script, the tester calls `debugHooks.placeCharacter(...)`: **Spirit Warrior** (or the **Test Character**) stands at that spot at once, standing still. It can be a point on the **Stage** or the top of the 13 m finish platform of the **Test Course**. `debugHooks.aim(...)` turns the camera to a given direction, for example straight up at the sky or down at the ground.
3. **Place an Enemy and hold it.** `debugHooks.placeEnemy("brute" | "ninja", distance)` puts a fresh **Brute** or **Ninja** at full health that many metres in front of the **Character**, facing it. `debugHooks.holdEnemy(kind, true)` keeps it calm: it stays where it is and does nothing on its own (no walking, attacking, leaping, throwing, lunging, hiding or running off), but it still takes blows, flinches, is stunned and is knocked away as in play. After a knock-away it flies and lands as in play, then stands held where it landed. `holdEnemy(kind, false)` lets it go back to fighting.

## Acceptance criteria
1. Opened without `?debug=1`, `window.debugHooks` is undefined and the F3 panel has no `debug hooks` line. All earlier checks still pass.
2. Opened with `?debug=1` (also as `?character=test&debug=1`), `window.debugHooks` exists and the F3 panel's last three lines are `debug hooks: on`, `Brute held: yes|no` and `Ninja held: yes|no`, in that order.
3. `placeCharacter(x, z)` puts the **Character** at that spot: the F3 `position` line shows those x and z, it stands on the ground or on top of what is there, and its speed is 0. `placeCharacter("finish-platform")` puts it on top of the 13 m finish platform (13 m; the F3 `feet height` line, in body lengths of 1.8 m, reads about 7.2). Given a height too, `placeCharacter(x, z, height)` puts its feet at that height and it falls from there as in play.
4. `aim(yaw, pitch)` turns the camera: the F3 `camera` line shows the yaw, a pitch straight up shows the sky and straight down shows the ground (within the camera's own limits).
5. `placeEnemy("brute", d)` or `placeEnemy("ninja", d)` puts a full-health **Enemy** of that kind on the ground d metres in front of the **Character**, facing it; one already there of that kind is replaced. The **Enemy**'s F3 lines show it.
6. After `holdEnemy(kind, true)` the F3 line `Brute held: yes` or `Ninja held: yes` shows, and the **Enemy** stays at its spot for at least 10 s without attacking or moving on its own. Combo blows, the knock-away and the finisher still hit it, stun it and push it as in play; after a push it lands and is held again where it landed. After `holdEnemy(kind, false)` the line reads `Brute held: no` or `Ninja held: no` and it fights again.
7. A call with a wrong argument (unknown kind, a spot past the Stage wall, a value that is not a number) returns `{ ok: false, reason }`, changes nothing and throws no error. A call that works returns `{ ok: true }`.
8. The hooks' logic (placing, holding, the argument checks) is plain logic with automated tests that run without a browser. All earlier tests still pass.

## Numbers
| What | Value | Whose |
|---|---|---|
| The address switch for the hooks | `?debug=1` | User |
| How long a held **Enemy** is checked to stay put | 10 s or more | Tuning |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting
value: check the behaviour a player would notice (for example "clearly faster than
running"), never a band around the number.

## Readings (settled now, so the checks and the build agree)
1. **Units.** `placeCharacter` takes x, z and height in body lengths, the same units as the F3 `position` and `feet height` lines, so the tester can copy them from the panel. `placeEnemy`'s distance is in metres, the unit the specs give reaches in (punch reach 1.5 m). `aim` takes degrees: yaw as the F3 `camera` line shows it, pitch from -90 (straight down) to 90 (straight up), held inside the camera's own limits.
2. **Too close.** A distance smaller than the two bodies allow puts the **Enemy** just touching the **Character** (point blank). An **Enemy** or **Character** is never placed inside a box, a **Pillar** or the Stage wall: a spot inside a box or platform puts it on top; a spot past the Stage wall returns `ok: false`.
3. **On top of what is there.** `placeCharacter(x, z)` without a height stands on the highest surface at that spot (ground, box, platform). To stand on a held **Brute**'s head, the tester places the **Character** above it with a height and lets it fall.
4. **Placing resets motion.** A placed **Character** or **Enemy** starts with no speed, no knock-away flight and no stun. The **Character**'s health, combo count and cooldowns do not change.
5. **Spawns.** A placed **Enemy** is a normal **Enemy** in every other way: it can be erased with the existing keys, and the spawn timers and the pause keys work as before. Placing works while spawns are paused.
6. **F3 lines.** With `?debug=1` only, the F3 panel's last three lines are, in this order, `debug hooks: on`, `Brute held: yes|no` and `Ninja held: yes|no`, after every line that exists today. A held line reads `no` when that **Enemy** is not held or not there.
7. **No keys.** The hooks add no key, button or click. The player's controls do not change, with or without `?debug=1`.
8. **Later features add their own hooks** to the same `window.debugHooks` object, under the same rules (only with `?debug=1`, `{ ok, reason }` answers, no keys). 007a-5 adds the forced states. **007b (the user's ruling, 2026-12-09):** 007b adds its own hook that sets ki; the supers' targets are set with `placeEnemy` and `holdEnemy`; the supers themselves are fired only by real key presses from the tester's script, never by a hook. In play, ki is charged with the C key.
9. **"In front"** is the camera's flat forward direction, the direction the F3 `camera` line shows and the punch and knock-away aim along. `placeEnemy` puts the **Enemy** on that line, so a distance within punch reach is inside the punch cone. The placed **Enemy** faces the **Character**.

## Wording rulings (the user, 2026-12-09)
The tester's write-checks found 16 lines that read two ways (W1 to W16). The user ruled on all of them:
1. **W1, the switch:** only `debug=1` exactly turns the hooks on. `debug=true`, `debug=yes`, a bare `?debug`, `DEBUG=1` or `#debug=1` count as off.
2. **W2, the order:** the switches work in any order, so `?debug=1&character=test` also gives the **Test Character** with hooks.
3. **W3, the distance:** `placeEnemy`'s distance runs from the **Character**'s centre to the **Enemy**'s centre.
4. **W4, a Pillar:** a spot inside a **Pillar** puts the body on top of it, as with a box.
5. **W5, the wall:** a spot where the body would reach into the Stage wall counts as past the wall and returns `ok: false`. A body is never moved to fit.
6. **W6, nothing to hold:** `holdEnemy(kind, true)` with no **Enemy** of that kind on the Stage returns `ok: false`.
7. **W7, whose hold:** a hold belongs to that one **Enemy**. A replacing `placeEnemy`, an erase or a new spawn gives an **Enemy** that is not held.
8. **W8, aim's range:** any yaw is taken (400 is the same as 40). A pitch outside -90 to 90, or a missing pitch, returns `ok: false` and changes nothing.
9. **W9, what moves a held Enemy:** only blows, the knock-away and the finisher. The **Character**'s body does not push an **Enemy**, held or not.
10. **W10, a low height:** a height at or below the surface there (0, a negative number, below a box top) is taken, and the **Character** stands on that surface.
11. **W11, the answer:** exactly `{ ok: true }` or `{ ok: false, reason }`, returned at once, not as a Promise.
12. **W12, height from where:** `placeCharacter`'s height is measured from the Stage floor, as the F3 `feet height` line reads.
13. **W13, the camera:** placing the **Character** leaves the camera's direction as it was.
14. **W14, types:** only a JavaScript number counts as a number (the text `"3"` is refused), and `holdEnemy`'s second value must be `true` or `false`.
15. **W15, names:** only the exact lowercase names `"brute"`, `"ninja"` and `"finish-platform"` count.
16. **W16, a negative distance:** a negative distance is smaller than the bodies allow, so it gives point blank (`ok: true`).

## Verify rulings (the user, 2026-12-09, after verify round 1)
The user ruled "The 3 are Pass" on the round's INCOMPLETE checks:
1. **A2-SKY, looking straight up:** PASS. `aim(yaw, 90)` reaches the camera's own upper limit, the same view as dragging the mouse all the way. That view shows about a quarter sky, and that is enough: criterion 4 says "within the camera's own limits".
2. **H2-N and H3-N, blows on a held Ninja:** PASS. A held Ninja takes the same blows, stun and knock-away as a held Brute. A free Ninja for comparison runs off, so the comparison is not needed.
3. **E3-ONE, a replaced Brute:** PASS. The F3 panel and one erase settle that only one Brute is there; the screenshot need not show the old spot.

## Out of scope
- Forcing a state (the **Ninja**'s wall-run, grapple or hiding; the **Brute**'s pin): 007a-5.
- Re-running 007a's delayed checks: after 007a-5.
- Any hook for ki or the supers: 007b.
- Cheat keys, a debug menu on screen, or anything the player sees without `?debug=1`.
