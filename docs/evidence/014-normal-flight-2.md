# 014 normal flight: verify 2
**FAIL** (1 FAIL; 627 PASS; 0 INCOMPLETE; old checks 129 of 129 not failing, see 001-22)

Commit under test: `4edbe74` on `feat/014-normal-flight`, spec 014 **version 8** (unchanged since round 1). Compared against main `0923905`. Both built and played from archive copies; REPO untouched. Full round. Date 2026-12-19.
Lines that touch V1 to V10 were judged by readings 23 to 32: 53 comparison lines with the new F3 line `flight` by reading 31, two lines on F in the feet beam by reading 23.

## FAIL
| Check | Result | Evidence | What the user would experience |
|---|---|---|---|
| **C3-RISE-AT-WALL-BESIDE-AN-ENEMY** (criterion 3: "Space raises him", "W flies him where the camera looks") | **FAIL** | In **Flight**, low at the **Stage** wall, with a **Brute** that walked up to him by itself. Space held 5 s: he rose 0.3 m, then hung dead still for 4.5 s (271 of 300 pictures). Camera 50° up and W held 5 s: the same, once for 4.9 s (292 pictures). He was in **Flight** (F3: `flight: slow`), not in a move, HP 65 to 75. In a sweep with a fresh game per case, 4 of 18 cases at the wall held him for 1.5 to 1.9 s of the 2 s that Space was held. | He is skimming low along the wall, a **Brute** comes at him, and he presses Space to get away. He jerks up a little and then hangs frozen between the wall and the **Brute**, for as long as he holds Space or looks up and holds W. |

More about this fault (records):
- **It is what is left of the round 1 fault.** Round 1's build does the same at this wall.
- **What freed him:** A, X, or F (3 runs). **What did not, in the same spot:** S, D, Space with Shift, or five left clicks and then Space, 2 s each.
- **It can end by itself:** once he came free after about 4 s.
- **On foot** at the same wall with a **Brute** on him, a jump raised him each time he was alive (3.9 m and 7.6 m).
- **In the corner** it was not seen (2 runs).
- Pictures: `reports/agentic-course-project/014-normal-flight-2/`, `wall-300-fly-Space-before.png` and `-after.png` (Space held 5 s between them), `wall-120-fly-Wup-before.png` and `-after.png` (W up).
- **Possible second reading (for information; the verdict stays FAIL):** criterion 3 does not mention solid bodies around him. If a wall and an **Enemy** together may hold him, this line could pass. Criterion 3 states no exception, and on foot he is not held there.

## The round 1 lines: fixed in the open
| Check | Result | Evidence |
|---|---|---|
| **C3-SPACE-BESIDE-AN-ENEMY** | PASS | The same spot as in round 1: he moves within 3 pictures, the **Brute** hits him at picture 3 (HP 100 to 90), and with Space still held he climbs 19.8 m in 2.5 s. With the **Brute** held still, so that nothing hits him: 23.7 m. Round 1: 0 m. |
| **C3-W-BESIDE-AN-ENEMY** | PASS | Camera 50° up, W held: hit the same way, then 14.5 m up in 2.5 s. With the **Brute** held still: 26.3 m. |
| More ways into that spot (new this round) | PASS | Feet beam from 5, 6 and 8 m, an **Enemy** walking up to him, flying into one, **Brute** and **Ninja**, a box, a wall without an **Enemy**: 52 scenes. Open-ground sweep with a **Brute**: free in 24 of 24 (round 1's build: held in 10 of 24). |
| Bodies stay solid | PASS | Flying into a **Brute** or a **Ninja**, straight on and at 3 angles, regular and fast: he comes no closer than on foot (within 2 cm), is not lifted over them and does not tremble. |

**How the two lines were decided:** in the first 40 pictures he rose only 1.3 m (Space) and 0.8 m (W), less than the 2 m of a clear pass, because the **Brute**'s hit pushed him in those pictures. The longer look and the runs without a hit show that the keys work. The same goes for the 25 of the 52 new scenes in which an **Enemy** was hitting him.

## Everything else
| Check | Result | Evidence |
|---|---|---|
| App and tests (C0) | PASS | `init.sh` exit 0; 970 of 970 tests pass; type check clean; no test of main is missing |
| Criterion 1: start, stop, Run over | PASS | take-off rise 1.0 m; F in a jump, a long fall and every move; ends by falling as from a jump |
| Reading 23: F in the feet beam | PASS | F did nothing, both ways (2 lines) |
| Criterion 2: no fall, no drift | PASS | 12 s still, also after a fast glide |
| Criterion 3: steering, all other lines | PASS | eight camera angles, the mouse, A/D level, X at the ground |
| Criterion 4: ceiling | PASS | his head stops at 50.0 m (feet 48.2 m, reading 30) for **Flight**, the beam and a jump. One **Stage** setting: `src/sim/config.ts:42`, read at `src/sim/simulation.ts:92` |
| Criterion 5: walls | PASS | never past them, also in a corner and near the ceiling |
| Criterion 6: fast Flight | PASS | 40.0 m/s against the beam's top 30.0; Space or X 20.0 with Shift; Shift on foot as on main |
| Criterion 7: ki | PASS | the same ki as on the ground in all seven stretches |
| Criterion 8: looks | PASS | all eight looks present and different, fists closed, changes smooth, none of the turned-down poses. The user's OK: spec, version 4 line. Taste not judged |
| Criterion 9: moves in Flight | PASS | every move runs, hits a **Brute** as on the ground, and leaves him in **Flight** |
| Criterion 10: no Flight, replay against main | PASS | every step, sound and picture identical. The only new thing on the screen is the F3 line `flight` (allowed, reading 31; 53 lines) |
| Criterion 10: the builder's report | PASS | `docs/log.md:2150`: the **Ninja** keeps throwing and hits him (HP 100 to 28 in about 12 s); the **Brute** walks under him, out of reach. Seen here at 11 m up: **Ninja** throwing until his HP was 0, **Brute** chasing and leaping below. `docs/log.md:2200`: if the player presses nothing, the **Brute** can hang in its jump against him. Reported only (reading 20); the FAIL above is about his own keys |
| Criterion 11: Test Character | PASS | F, X, Shift and Ctrl+F identical to main |
| Criterion 12: one piece | PASS | the rules are in `src/sim/flight.ts`, run by `src/sim/simulation.ts`. He flies because of one entry in his setup, with his own speeds (`src/sim/characters.ts:34`, `:42`); the **Test Character**'s setup has none |
| Criterion 12: the builder's test | PASS | `tests/flight-sim.test.ts`, "Flight given to another Character (criterion 12)": enough by reading 32. It failed when a **Flight** rule was broken on purpose, twice |
| Criterion 12: trial game | PASS | the **Test Character**, given **Flight** by his setup alone at 9 and 21 m/s, flew at 9.0 and 21.0 and kept the rules |
| Criterion 13: limbs | PASS | 45 s or more of each way of flying (added up, reading 25). No knee or elbow bent the wrong way, no flip or spin, also in blows and shots. Steady flight: most turn in one picture 6.3° (limit 8°) |
| Old checks (Test Character) | PASS, one flaky | 129 lines on each commit. See below |
| Controls | PASS | main against main identical; changed random numbers and planted faults were seen |
| Clean-up | PASS | no browser or server left; REPO `git status` unchanged; the mouse was never trapped |

## Old checks: two lines differed once
Both measure wall-clock time, and ran while two other scripts ran.
- **001-22** (feature 001, run and dash into a box): failed once on `4edbe74` (read as z -27.55, past the box at -4.97), **passed when re-run alone**. It passed on main `0923905` in this round and on `3d05761` in round 1. Extra look: 36 runs and dashes into that box on a frozen clock gave identical results on `4edbe74` and main, never inside the box. Counted as flaky, not as a FAIL.
- **002-18** (feature 002, jumps and dashes): failed once on **main**, passed on `4edbe74`. Main was not re-run alone.

## Spec lines with two readings
- Criterion 3 and solid bodies around him (see the FAIL). No other.

## Not covered
- Sound as heard, the real mouse capture, a real graphics card and its frame rate.
- How the looks feel (the user's OK).
- An **Enemy** pushing him into the ceiling; a **Brute** pinning him against a box; a **Ninja** pinning him at the wall; **Flight** over the Test Course beyond one box.
- The replay plays fixed scenes; a difference only elsewhere or after long play is not seen.
