# 014 normal flight: verify 1
**FAIL** (2 FAIL, both the same fault; 573 PASS; 0 INCOMPLETE)

Commit under test: `3d05761` on `feat/014-normal-flight`, spec 014 **version 8**. Compared against main `0923905`. Both built and played from archive copies; REPO untouched. Date 2026-12-19.
The checks were written from version 7. The lines that touch V1 to V10 were judged by readings 23 to 32: 53 comparison lines with the new F3 line `flight` by reading 31, the two lines on F in the feet beam by reading 23.

## FAIL
| Check | Result | Evidence | What the user would experience |
|---|---|---|---|
| **C3-SPACE-BESIDE-AN-ENEMY** (criterion 3: "Space raises him") | **FAIL** | In **Flight** low over the ground, after a feet beam carried him into a **Brute**: Space held 40 pictures raised him 0 m. Held 5 s: still 0 m. The same on three runs, also with a **Brute** that nothing held still, met by a beam from 5 m and 8 m (not from 12 m, where he did not hit it). He was not hit, stunned or in a move (HP 100 to 100, move "none"). | He skims low, rams a **Brute**, and presses Space to get away. Nothing happens for as long as he holds it: he and the **Brute** hang frozen against each other, the **Brute** in the state "jumping". |
| **C3-W-BESIDE-AN-ENEMY** (criterion 3: "W flies him where the camera looks") | **FAIL** | The same spot, camera 50° up, W held 40 pictures: 0 m up, 0 m along. The same on a second run. | Looking up and flying away does nothing either. |

More about this fault (records):
- **It needs no feet beam.** He skimmed at the ground in **Flight** and a **Brute** walked up to him. After 4 s, Space held 2 s raised him 0.63 m and no more; after 7 s, 0 m. (HP 65 by then from earlier hits; whether he was stunned at that moment was not recorded, so this is a record, not part of the verdict.)
- **What frees him:** D, S or X held moved him within 3 to 6 pictures. F ended **Flight** and he could then jump.
- **Where it was not seen:** hovering at the usual 1 m after take-off with a **Brute** coming, Space raised him 19 m in 2 s each time (3 of 3).
- **On foot** in the same situations a jump always got him away (3.9 m, every time).
- Pictures: `reports/agentic-course-project/014-normal-flight-1/held-Space-before.png`, `held-Space-after.png`, `free-true-8-60.png`.
- **Possible second reading (for information; the verdict stays FAIL):** criterion 3 does not mention an **Enemy**'s body in the way. If a body against him may hold him, these two lines could pass. Criterion 3 states no exception and on foot he is not held, so they are reported as FAIL.

## Everything else
| Check | Result | Evidence |
|---|---|---|
| App and tests (C0) | PASS | `init.sh` exit 0; 955 of 955 tests pass; type check clean; no test of main is missing |
| Criterion 1: start, stop, Run over | PASS | take-off rise about 1 m; F in a jump, a long fall and every move; ends by falling as from a jump |
| Reading 23: F in the feet beam | PASS | F did nothing, both ways (2 lines) |
| Criterion 2: no fall, no drift | PASS | 12 s still, also after a fast glide |
| Criterion 3: steering, all other lines | PASS | eight camera angles, the mouse, A/D level, X at the ground |
| Criterion 4: ceiling | PASS | his head stops at 50.0 m (feet 48.2 m, reading 30) for **Flight**, the beam and a jump. One **Stage** setting: `src/sim/config.ts:42`, read at `src/sim/simulation.ts:90` |
| Criterion 5: walls | PASS | never past them, also in a corner and near the ceiling |
| Criterion 6: fast Flight | PASS | 40.0 m/s against the beam's top 30.0; Space or X 20.0 with Shift; Shift on foot as on main |
| Criterion 7: ki | PASS | the same ki as on the ground in all seven stretches |
| Criterion 8: looks | PASS | all eight looks present and different, fists closed, changes smooth, none of the turned-down poses. Readings 27 and 29 hold. The user's OK: spec, version 4 line. Taste not judged |
| Criterion 9: moves in Flight | PASS | every move runs, hits a **Brute** for the same damage as on the ground, and leaves him in **Flight** |
| Criterion 10: no Flight, replay against main | PASS | every step, sound and picture identical. The only new thing on the screen is the F3 line `flight` (allowed, reading 31; 53 lines) |
| Criterion 10: the builder's report | PASS | `docs/log.md:2150`: the **Ninja** keeps throwing and hits him (HP 100 to 28 in about 12 s); the **Brute** walks under him, out of reach. Seen here too, at 11 m up: **Ninja** throwing until his HP was 0, **Brute** chasing and leaping below. Reported only (reading 20) |
| Criterion 11: Test Character | PASS | F, X, Shift and Ctrl+F identical to main |
| Criterion 12: one piece | PASS | the rules are in `src/sim/flight.ts`, run by `src/sim/simulation.ts:337-394`, which names no **Character**. He flies because of one entry in his setup: `src/sim/characters.ts:20`, `:42`; the **Test Character**'s (`:37`, `:44`) has none. Own speeds: `:34` |
| Criterion 12: the builder's test | PASS | `tests/flight-sim.test.ts:447`: rise, hover, W along the camera, Shift, stop and F off with his own speeds (enough by reading 32). It failed when a **Flight** rule was broken on purpose, twice |
| Criterion 12: trial game | PASS | the **Test Character**, given **Flight** by his setup alone at 9 and 21 m/s, flew at 9.0 and 21.0 and kept the rules |
| Criterion 13: limbs | PASS | 45 s or more of each way of flying (added up, reading 25). No knee or elbow bent the wrong way, no flip or spin, also in blows and shots. Steady flight: most turn in one picture 6.3° (limit 8°) |
| Old checks (Test Character) | PASS | 129 lines on each commit, the same result on all 129, none failing |
| Controls | PASS | main against main identical; changed random numbers and planted faults were seen |
| Clean-up | PASS | no browser or server left; REPO `git status` unchanged; the mouse was never trapped |

## Spec lines with two readings
- Criterion 3 and an **Enemy**'s body in the way (see above). No other.

## Not covered
- Sound as heard, the real mouse capture, a real graphics card and its frame rate.
- How the looks feel (the user's OK).
- An **Enemy** pushing him into the ceiling; **Flight** over the Test Course beyond one box.
- The replay plays fixed scenes; a difference only elsewhere or after long play is not seen.
- The fault above was tried with the **Brute** only, not the **Ninja**.
