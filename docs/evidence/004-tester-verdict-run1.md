# 004 · Basic combat, health and the Brute · verify run 1

Branch `feat/004-combat-brute`, commit `0b9bc35`, 2026-12-02. Clean clone, `init.ps1` passed (19 files, 163 tests, build, smoke). Headless bundled Chromium, muted, fresh profile, faked pointer lock (checked before clicking). Not tested: sound by ear, real mouse capture and feel in a desktop browser.

## Failures

### F1. The Brute's jump often goes far above 4 m (criterion 9: about 4 m, within 10%)
- Did: Character standing still on open ground near the start, Brute coming at it; many spawns; recorded jumps.
- Expected: peak 3.6 to 4.4 m.
- Happened: 13 take-offs from the ground: **four at 4.18-4.20 m, nine at 5.15-6.64 m** (up to 66% over). The same places give the same heights again.
- Peaks (m): 4.18, 4.18, 4.19, 4.20, 5.15, 5.26, 5.59, 5.75, 5.78, 5.83, 6.10, 6.64, 6.64.
- Examples (Brute x, z when the recording of that jump began, metres): (22.7, -19.0) 6.64; (3.4, -15.5) 6.10; (0.9, -15.7) 5.75-5.83; (3.65, -9.6) 5.15-5.26; (3.65, -9.2) 4.18; (-3.1, -15.6) 4.18.
- Fails under any reading of "peak": jumps of 5.15, 5.26, 5.59, 6.64 and 6.64 m both start and end on the ground, so no landing spot needed the height.
- The user sees: a Brute that sometimes leaps normally and sometimes flies up past the top of the screen.
- Evidence: `004-combat-brute-1/high-jumps.png`, `004-combat-brute-1/jump-episodes.txt` (peak = rise above the ground; three separate recording runs; its one row starting at 2.98 m is a jump from a box, not counted).
- Method: height read from the positions the page sends to WebGL, camera still. Scale checked against one box: this method gave 3.00 m for its top, F3 gave 3.006 m with the Character standing on it. A screenshot pixel ruler tried first was inaccurate and is not used.

### F2. The Brute sometimes goes around a box instead of coming straight and jumping (criterion 7, spec items 13 and 15)
- Did: Character standing still; 60 spawns, Brute path logged from F3.
- Expected: straight line; a box in the way makes it jump.
- Happened: 48 runs stayed within 0.5 m of the line. 10 left it by more than 1 m (up to 3.6 m). In 2 of those (2.8 m and 3.6 m) it reached the Character **without ever jumping**. The logged paths show it moving along one axis only for a stretch, as if pressed along a box face.
- The user sees: the Brute sliding sideways along a box and walking round its corner.
- Evidence: `004-combat-brute-1/slide-around-box-log.json`.
- Two readings: "no detour" = never leaves the line to get past an obstacle (FAIL; the tester's check was written this way before the build), or "no detour" = no deliberate route finding, so being pushed along a face is acceptable (would pass). The spec owner should confirm. The verdict does not depend on it: F1 fails on its own.

### F3. README not updated (tester check, not one of the 16 criteria)
- README still describes three features; its controls table has no left click, right click, Del or End, and there are no health rules. The in-game hint bar does list the keys.

## Results

| Check | Result | Evidence |
|---|---|---|
| 1 Punch in reach takes 10 | PASS | 5/5 at 1.78 m centre to centre (the Brute comes no nearer than 1.7-1.85 m) |
| 2 Punch at 2.5 m takes nothing | PASS | 6 clean tries at 2.4-2.8 m, 0 damage |
| 3 Punch cooldown, hold | PASS | 0.15 s pair 10; 0.45 s pair 20; 8 in 1 s 30; hold: one punch |
| 4 Punch beside / behind | record | 0 / 0 |
| 5 Crescent and crosshair | PASS | crescent flies to the centre dot |
| 6 Slash takes 15 | PASS | 3/3 at 11-12 m, about 45 m/s |
| 7 Slash range 20 m | PASS | fired at 22.1 / 23.1 m it hit once the Brute had come to 17.1 / 18.5 m; at 26.8, 30.8, 37 m nothing; 18.8 m hits |
| 8 Slash cooldown 1.5 s | PASS | clicks at 0, 0.5, 1.2 s: 15 total; at 1.7 s another 15 |
| 9 Slash stops at obstacle | PASS | `slash-stops-at-box.png`; Brute behind the box took 0 (2 tries) |
| 10 Health bar | PASS | top-left, "Test Character", 100/100, no overlap with fps or F3 |
| 11 Bar matches damage | PASS | 90% then 65% of width at HP 90 and 65 |
| 12 Recent-damage strip | PASS | light strip shrinks in 0.4-0.8 s |
| 13 Regen | PASS | starts at 15.0 s, 5.0/s, stops at 100; Out of Combat flips at 15 s |
| 14 Combat stops regen | PASS | taking a hit; dealing a hit (flat, rises again at 15.05 s) |
| 15 Attacks into air while healing | record | healing continues |
| 16-18 Run over | PASS | message 2.0 s; at start with 100 HP 2.0 s after 0; best 25.17 kept; new Brute 43 m away; HP never below 0 |
| 19 Brute look and size | PASS | purple stickman, separate parts, head bar; about 1.64 x the Character (`brute-look.png`) |
| 20 Brute HP 300, head bar drops | PASS | panel 300 to 290; bar shorter |
| 21 Straight chase, speed (open ground) | PASS | 0.81 x run speed, 0.01 m off line |
| 22 Follows a moving Character | PASS | heading within 1 degree |
| 23 No detour around obstacles | **FAIL** | F2 |
| 24 Wind-up about 0.6 s, visible | PASS | 0.50-0.55 s between first and last 50 ms sample; arm raised, body turns pinkish |
| 25 Strike 25, spacing | PASS | -25 each; 2.1 s strike to strike (1.5 s from strike to next wind-up) |
| 26 Stepping out during wind-up | PASS | 3/3, 0 damage |
| 27 Jump peak about 4 m | **FAIL** | F1. Fast up and down: PASS (4.2 m jump takes about 0.55-0.7 s in the air) |
| 28 Landing shockwave | PASS | near (1.7, 1.8, 2.4 m): -10, pushed about 4.5 m away; far (5.2 m and more): nothing |
| 29 Ring and shake | PASS | `landing-ring.png`; view jitters about 0.4 s on a close landing |
| 30 Gives up and returns | PASS | Character on the top platform (13 m): jumps, leaves 4.5 s after the first jump, walks to its spawn spot, chasing again once the Character is down |
| 31 Best time unharmed | PASS | 25.17 before and after |
| 32 Defeat | PASS | gone at once, new one after 4.95 s |
| 33 Spawn spots | PASS | 250 spawns read at first frame: closest 15.07 m, none in the course corner, 244 distinct 1 m spots; 32 sampled spots walked to |
| 34 Del | PASS | gone in 47 ms, new one after 5.0 s |
| 35 End pause | PASS | label shown, none in 12 s, resume 0.13 s; a present Brute stays |
| 36 Pause through Run over, reload clears | PASS | no new Brute while paused; Brute on load and reload |
| 37 Mashing Del/End | PASS | one Brute in the panel, no errors |
| 38 F3 panel | PASS | HP, Out of Combat, Brute HP, position, state (chasing, winding up, jumping, leaving all seen). Position has no height |
| 39 Enemy base empty places, unfinished list | PASS | all four in `docs/unfinished.md`; a passing project test names the places (code not read) |
| 40 Logic tests | PASS | all groups present; 001-003 tests still pass |
| 41 Red stickman, no capsule | PASS | four angles, `capsule-vs-stickman.png` |
| 42 Character height | PASS | 131 px vs 136 px on main (-3.7%); same feet height |
| 43 Movement and earlier features | PASS | run 6.00, jump 1.34, double 2.62-2.67, dash 18 for 0.19 s, mouse lock, course times, 60 fps with a Brute |
| 44 README | **FAIL** | F3 |
| 45 Impatient user | PASS | no errors or bad values; punch still 10 |

## Observations (no verdict)
- Punch reach: a hit lands with 1.78 m between centres (19% over "about 1.5 m" if measured centre to centre; inside it if measured to the Brute's body).
- Slash aim: at the default camera angle the crosshair lies on the ground short of a Brute 12 m away; the player must look up to hit.
- The Brute attacks while the mouse is not captured (during the lock tests the Character's HP fell to 25 while releasing and relocking).
- F3 shows "jumping" for about 0.2 s when the Brute only walks off a ledge; that landing has no shockwave.
- During the wind-up the Brute turns pinkish-red, close to the Character's colour.

## Spec readings used
R1 punch direction: tested with the camera on the Brute; beside/behind recorded. R2 straight line = heading to the Character's current spot. R3 running away on open ground for 10 s: no give-up. R4 strike spacing judged strike to strike. R5 corner = platforms plus plates plus 1 m. R6 only damage dealt or taken counts. R7 after a paused Run over the old Brute vanished (allowed). R8 the Brute does land on boxes. R9 shockwave distance measured flat. R10 whole numbers compared.
