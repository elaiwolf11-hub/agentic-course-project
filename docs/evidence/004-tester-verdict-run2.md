# 004 · Basic combat, health and the Brute · verify run 2

Branch `feat/004-combat-brute`, commit `6a311cb`, 2026-12-03. Clean clone, `init.ps1` passed (20 files, 169 tests, build, smoke). Headless bundled Chromium, muted, fresh profile, faked pointer lock (checked before clicking). Mouse was never trapped. Server and browsers stopped at the end.
Not tested: sound by ear, real mouse capture and feel in a desktop browser. The code behind the Enemy base's empty places was not read (see check 39).

One open item (F1). It depends on how "within about 3 m" is read, so the user has to decide.

## F1. No shockwave damage when the Brute lands on a 3 m box right beside the Character (criterion 9, item 15)
- Did: Character standing on the ground next to a 3 m box, the Brute coming from the other side of it.
- Expected (flat-distance reading): a landing within 3 m takes 10 HP and pushes the Character.
- Happened: 7 jumps landed on the box top 0.8 to 2.5 m away measured flat. HP did not change and there was no push, every time.
- The user sees: a shockwave ring spreading on the box top just above and beside them, and nothing happens to them.
- **Two readings.** (a) "Within 3 m" is flat distance, ignoring height: **FAIL**. This is the rule the tester's checks fixed before the build (R9). (b) "Within 3 m" is straight-line distance including height: these landings are about 3.1 to 3.9 m away (3 m of it height), so **PASS**, with the nearest one (3.1 m) still inside "about 3 m" if read loosely. The spec does not say. The tester returns FAIL because it is unsure. If the user means (b), nothing else in this run blocks a PASS.
- Evidence: `004-combat-brute-2/box-top-landings.txt` (rows with start height about 3.2-3.8, peak about 7.4, end about 6.4 are jumps from the ground onto the box; ground level reads about 3.24), `landing-on-box-above.png`.

## The three run 1 failures
- **Jump height: fixed.** 22 take-offs from the ground, all 4.18 to 4.19 m (run 1: up to 6.64 m), including the places that jumped high before. In the air 0.63 to 0.90 s.
- **Sliding around boxes: fixed.** 60 runs, all stayed within 0.5 m of the straight line (run 1: 10 left it by more than 1 m).
- **README: fixed.** It lists left click, right click, Delete, End, health rules and the Brute.

## Results
| Check | Result | Evidence |
|---|---|---|
| 1 Punch in reach | PASS | 5/5 took 10, at 1.76 m centre to centre |
| 2 Punch at 2.5 m | PASS | 6 clean tries at 2.44-2.61 m, 0 damage |
| 3 Punch cooldown, hold | PASS | quick pair 10; 0.45 s pair 20; 8 in 1 s 30; hold 10 |
| 4 Punch beside / behind | record | 0 / 0 |
| 5 Crescent and crosshair | PASS | `overview.png`, `slash-stops-at-box.png` |
| 6 Slash damage | PASS | 15, about 43-49 m/s |
| 7 Slash range | PASS under one of two readings | nothing from 26.9-37.9 m. A slash fired at 25.9 m hit when the Brute's centre was 20.4 m away: beyond 20 m centre to centre, within it as crescent travel to the body. 19 m hit (one earlier try at 19 m missed, probably aim) |
| 8 Slash cooldown | PASS | second click at 0.5 or 1.2 s: 15 only (6/6); at 1.65 s: two hits of 15 (3/3) |
| 9 Slash stops at obstacle | PASS | crescent ends at the box face; Brute behind it took 0 (2/2) |
| 10-12 Health bar and strip | PASS | top-left, name over red bar; at 75 HP the red part is 194 of 260 px; light strip shrinks to the value |
| 13 Regen | PASS | starts at 15.0 s, about 4.7-5 HP/s, stops at 100 |
| 14 Combat stops regen | PASS | taking and dealing damage; next rise after 15.1 s |
| 15 Attacks into air while healing | record | healing continues |
| 16-18 Run over | PASS | message 1.95 s; at start 2.05 s after 0 HP; best 25.17 kept; new Brute 44 m away |
| 19 Brute look and size | PASS | purple, separate parts, head bar, 1.69 x the Character (pixels) |
| 20 Brute HP | PASS | 300, then 290 after a punch |
| 21-22 Straight chase | PASS | 0.78-0.80 x run speed, at most 0.01 m off line; heading within 1 degree of a moving Character |
| 23 No detour around obstacles | PASS | 60/60 on the line |
| 24 Wind-up | PASS | 0.55-0.59 s; arm raised and body turns pink-red (`shockwave-and-windup.png`) |
| 25 Strike | PASS | -25; 2.1 s strike to strike, 1.5 s strike to next wind-up |
| 26 Step out during wind-up | PASS | 3/3, no damage |
| 27 Jump peak | PASS | `jump-episodes.txt` (rows starting near 3 m are walking off a box, not jumps) |
| 28 Landing shockwave | **FAIL** (F1) | same level: 4 near landings (1.8-2.0 m) took 10 and pushed 3.9-4.3 m straight away; ground landings from 3.8 m and farther did nothing. On a box 3 m above: nothing |
| 29 Ring and shake | PASS | ring visible; view oscillates after a near landing. No far-landing comparison for the shake |
| 30 Gives up, returns, comes again | PASS | leaves 4.05 s after the first jump, walks back to within 1.1 m of its spawn spot (`giveup-log.json`); chases again once the Character is down. While below the platform it keeps jumping in place |
| 31 Best time unharmed | PASS | 25.17 before and after |
| 32 Defeat | PASS | gone at once, new one after 5.0 s |
| 33 Spawn spots | PASS | 400 more spawns timed from the key press: closest first reading 15.22 m, none under 15; none in the course corner; about 300 distinct spots; 28 sampled spots walked to. The Character was not placed at the planned positions near edges or the course corner (the script could not walk there) |
| 34-37 Del and End | PASS | gone in 17 ms, new one after 5.0 s; none in 12 s while paused; resume 0.13 s; pause survives Run over; reload clears it; mashing leaves one Brute |
| load spawn | PASS | Brute present on load and 3 reloads |
| 38 F3 panel | PASS | all fields; chasing, winding up, jumping, leaving seen |
| 39 Enemy base places, unfinished list | list PASS, code UNVERIFIED | all four are in `docs/unfinished.md`. The tester did not read the code (mission 24); a project test claims the places exist |
| 40 Logic tests | PASS | 169 tests, all groups, 001-003 included |
| 41 Red stickman | PASS | no capsule |
| 42 Character height | PASS | 131 px vs 136 px capsule on main (-3.7%); same feet height |
| 43 Earlier features | PASS | run 6.00, jump 1.34, double 2.62-2.67, dash 18 for 0.2 s, mouse lock, course times about 24 s, 60 fps while chased |
| 44 README | PASS | |
| 45 Impatient user | PASS | no errors or bad values; punch still 10 |

## Notes
- **Spawn distance, earlier readings.** 2 of 250 frame readings (14.77, 14.82) and 3 delayed readings (13.97-14.86) were under 15 m. The delayed ones were read 0.12 s late: 15 - 8.7 x 0.12 = 13.96. The 400 spawns timed from the key press showed none under 15 m.
- **Flaky check script:** the mouse-lock regression script crashed once while another browser was running; rerun alone it passed all three modes. A spawn-spot walk of 300 spots ran too long and its browser tab crashed; it was rerun on a 28-spot sample, where 4 spots needed a second straight walk and were then reached.
- The 002 box-top search found no box (same script limit as run 1).

## Spec readings (two ways to read; the one used is stated)
R1 punch direction: tested with the camera on the Brute; beside/behind recorded. R2 straight line: heading to the Character's current spot. The run 1 "no detour" question (never leave the line, or only no route finding) no longer matters: the Brute passes both. R3 give-up: judged on an unreachable high spot; running away on open ground for 10 s gave no give-up. R4 strike spacing judged strike to strike (end-to-next-wind-up is 1.5 s, so both readings pass). R5 corner = platforms plus plates plus 1 m. R6 only damage dealt or taken counts. R7 after a paused Run over the old Brute vanishes (allowed). R8 the Brute lands on boxes. R9 shockwave distance measured flat. R10 whole numbers compared. Punch reach "about 1.5 m": a hit lands at 1.76 m between centres, which is inside it only if measured to the Brute's body.
