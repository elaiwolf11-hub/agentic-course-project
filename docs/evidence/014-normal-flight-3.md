# 014 normal flight: verify 3
**PASS-PENDING-RULINGS** (0 FAIL; 853 PASS; 4 INCOMPLETE, one question; old checks: none fails on this commit)

Commit under test: `d91036d` on `feat/014-normal-flight`, spec 014 **version 8** (unchanged since round 1). Compared against main `0923905`. Both built and played from archive copies; REPO untouched. Full round. Date 2026-12-19.
Lines that touch V1 to V10 were judged by readings 23 to 32: 53 comparison lines with the new F3 line `flight` by reading 31, two lines on F in the feet beam by reading 23.

## INCOMPLETE: one question for the user
| Check | Result | The moment | Reading A (PASS) | Reading B (FAIL) |
|---|---|---|---|---|
| **C3-S-INTO-THE-BRUTE** (criterion 3: "S the opposite way"), 4 scenes | INCOMPLETE | Low in **Flight** against the **Stage** wall or a box, camera towards it, a **Brute** exactly behind him in the state "jumping". S held 2 s: he moves 0 m. | A solid body straight in his way stops him, as a wall does. | Criterion 3 states no exception, so S must get him away. |

Evidence:
- 0 m in 120 pictures, HP 75 all the time, the **Brute** hanging still. The same at the wall and at the box, two runs each.
- With the camera only 2° to the side, S gets him out (19 m). Space, W up, A and D get him out from the same spot.
- On foot in the same place S moves him at most 0.14 m too, but there the **Brute** goes on fighting and hits him (HP 50 to 25). In **Flight** both hang still.
- With a **Brute** that is held still, **Flight** and on foot are the same (0.14 m).
- Picture: `reports/agentic-course-project/014-normal-flight-3/S-into-the-Brute.png`.

## The fault of rounds 1 and 2: gone
| Check | Result | Evidence |
|---|---|---|
| **C3-RISE-AT-WALL-BESIDE-AN-ENEMY** (the FAIL of round 2) | PASS | Same spot, low at the **Stage** wall with a **Brute** against him. Space held 5 s: 47 to 48 m up (round 2: 0.3 m). Camera 50° up and W held: up to the ceiling. Sweep with a fresh game per case: free in 18 of 18 at the wall (round 2: held in 4), 24 of 24 in the open. |
| **C3-SPACE-BESIDE-AN-ENEMY**, **C3-W-BESIDE-AN-ENEMY** (the FAILs of round 1) | PASS | He moves within 3 pictures. The **Brute**'s hit then pushes him, so in 40 pictures he rises only 1.0 m (Space) and 0.7 m (W). With the key still held he is 19.4 m and 14.2 m up after 2.5 s. With the **Brute** held still: 23.7 m and 26.3 m. |
| New: two solid things around him | PASS | 144 scenes with Space or W up: wall (two sides), corner, box, pillar and open ground, with a **Brute**, a **Ninja** or both. Never held; never inside a box, past a wall or under the ground. 17 of the 144 do not count (with both **Enemies** he was already run over). Round 2's build in the 72 wall and corner scenes: held in 13. |
| New: every key there | PASS | 84 scenes with a **Brute** at the wall, the corner and the box: Space, W up, A, D, S, with Shift and together. 80 free; the other 4 are the INCOMPLETE above. |
| Bodies stay solid | PASS | Flying into a **Brute** or a **Ninja**, straight on and at 3 angles, regular and fast: he comes no closer than on foot (within 2 cm), is not lifted over them and does not tremble. |

**Hit while getting away:** in 27 more short scenes an **Enemy** hit him in the first 40 pictures, so he rose less than 2 m in them. He moved within 5 pictures in each, and the longer looks show him climbing on. In one new scene (both **Enemies** at the wall) hits took him from HP 59 to 6 in 2 s and he got only 0.6 m up; he was never still. Counted as PASS: hits push him (reading 3), and what **Enemies** do while he flies is not judged (reading 20).

## Everything else
| Check | Result | Evidence |
|---|---|---|
| App and tests (C0) | PASS | `init.sh` exit 0; 1004 of 1004 tests pass; type check clean; no test of main is missing |
| Criterion 1: start, stop, Run over | PASS | take-off rise 1.0 m; F in a jump, a long fall and every move; ends by falling as from a jump |
| Reading 23: F in the feet beam | PASS | F did nothing, both ways (2 lines) |
| Criterion 2: no fall, no drift | PASS | 12 s still, also after a fast glide |
| Criterion 3: steering, all other lines | PASS | eight camera angles, the mouse, A/D level, X at the ground |
| Criterion 4: ceiling | PASS | his head stops at 50.0 m (feet 48.2 m, reading 30) for **Flight**, the beam and a jump. One **Stage** setting: `src/sim/config.ts:42`, read at `src/sim/simulation.ts:94` |
| Criterion 5: walls | PASS | never past them, also in a corner and near the ceiling |
| Criterion 6: fast Flight | PASS | 40.0 m/s against the beam's top 30.0; Space or X 20.0 with Shift; Shift on foot as on main |
| Criterion 7: ki | PASS | the same ki as on the ground in all seven stretches |
| Criterion 8: looks | PASS | all eight looks present and different, fists closed, changes smooth, none of the turned-down poses. The user's OK: spec, version 4 line. Taste not judged |
| Criterion 9: moves in Flight | PASS | every move runs, hits a **Brute** as on the ground, and leaves him in **Flight** |
| Criterion 10: no Flight, replay against main | PASS | every step, sound and picture identical. The only new thing on the screen is the F3 line `flight` (allowed, reading 31; 53 lines) |
| Criterion 10: the builder's report | PASS | `docs/log.md:2150`: the **Ninja** keeps throwing and hits him (HP 100 to 28 in about 12 s); the **Brute** walks under him, out of reach. Seen here at 11 m up: **Ninja** throwing until his HP was 0, **Brute** chasing and leaping below. `docs/log.md:2200` and `:2216`: the **Brute** can hang in its jump against him, and its hop can put its body into his. The hanging was seen here too. Reported only (reading 20) |
| Criterion 11: Test Character | PASS | F, X, Shift and Ctrl+F identical to main |
| Criterion 12: one piece | PASS | the rules are in `src/sim/flight.ts`, run by `src/sim/simulation.ts`. He flies because of one entry in his setup, with his own speeds (`src/sim/characters.ts`, `SPIRIT_FLIGHT`); the **Test Character**'s setup has none |
| Criterion 12: the builder's test | PASS | `tests/flight-sim.test.ts:446`: enough by reading 32. It failed when a **Flight** rule was broken on purpose, twice |
| Criterion 12: trial game | PASS | the **Test Character**, given **Flight** by his setup alone at 9 and 21 m/s, flew at 9.0 and 21.0 and kept the rules |
| Criterion 13: limbs | PASS | 45 s or more of each way of flying (added up, reading 25). No knee or elbow bent the wrong way, no flip or spin, also in blows and shots. Steady flight: most turn in one picture 6.3° (limit 8°) |
| Old checks (Test Character) | PASS | 129 lines on each commit, none failing on `d91036d`; one line needed a second run, and one failed on main only. See below |
| Controls | PASS | main against main identical; changed random numbers and planted faults were seen |
| Clean-up | PASS | no browser or server left; REPO `git status` unchanged; the mouse was never trapped |

## Old checks: two lines to know about
Both play in real time and ran while two other scripts ran.
- **003-13** (feature 003, the route without the start plate): the script could not finish its climb on `d91036d`, so it gave no verdict. **Passed when re-run alone.** Passed on main.
- **001-22** (feature 001, run and dash into a box): **failed on main** `0923905` (z -27.55, past the box at -4.97), passed on `d91036d` both times (the second time alone). The same line failed once on `4edbe74` in round 2. It now also happens without 014's code, so it is flaky and not a fault of 014.

## Spec lines with two readings
- Criterion 3 and a solid body straight in his way: the INCOMPLETE above. No other.

## Not covered
- Sound as heard, the real mouse capture, a real graphics card and its frame rate.
- How the looks feel (the user's OK).
- Both **Enemies** against him for more than about 5 s: he was mostly run over first (17 scenes not counted).
- An **Enemy** pushing him into the ceiling; **Flight** over the Test Course beyond one box and one pillar.
- The replay plays fixed scenes; a difference only elsewhere or after long play is not seen.
