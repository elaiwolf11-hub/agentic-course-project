# 007d body hit physics: verify 2

**Verdict: PASS** (0 FAIL that counts; 5 INCOMPLETE; old checks 114 PASS / 0 FAIL)

- Branch `feat/007d-body-hit-physics`, commit `4d16a1c` (spec v6). Init script OK (install, tests, build, smoke). Build into the tester's folder left the repo unchanged.
- Judged against spec v6: Wording rulings D1-D13 (D9b), Verify 1 rulings (L1, C7b, INC, POSE, C7-STUN fix).
- All 8 browser parts ran in 3 lanes. `clash`, `touch` and `speed` were then re-run alone (timing rule); where the parallel and alone runs differ, both are given. The `base` yardsticks are reused from verify 1 (the base build c2fbb30 did not change).

## Results
| Check | Result | Evidence | What the user would experience (FAIL) |
|---|---|---|---|
| C1-SQUARE-BRUTE / -NINJA | PASS | ~22 m/s at the hit, 29 HP, thrown along the flight, far | |
| C2 (glance left, right, more glancing, Ninja) | PASS | cosSq 0.74-0.76: thrown to the other side and closer than square | |
| C3-UP-NINJA | PASS | 45° climb: higher than level, landed, stopped | |
| C4-DOWN-BRUTE, C4-STEEPER-BRUTE | PASS | -38° and -70°: forward, closer than square | |
| C4-STRAIGHT-DOWN-BRUTE | PASS (ruling INC/D8) | steepest flight in play -70°; straight down is unit tests only | |
| C5-HIGH-NINJA / -BRUTE | PASS | top-of-body flight: body hit, 29 HP (D1) | |
| C6-SPEED-CLIMB | PASS | `speed 3D:` 13.1 → 30.0, climbs in 6 steps, flat 765 ms | |
| C6-NEW-PRESS | PASS | top 30.0, new press early 12.0, later 17.8 | |
| C6-MASH | PASS | at most 1 body hit per press, landed, walked 12 m | |
| C6-SHORT-LONG-BRUTE | INCOMPLETE (scene) | short-hop scene not met in either run (verify 1 first run passed it: 16 HP / 7.8 m vs 37 HP / 18.3 m) | |
| C6-SHORT-LONG-NINJA | INCOMPLETE | Parallel run PASS. Alone run: short hop 14 HP / 8.0 m; long run-up (28.7 m/s) 37 HP but moved only 0.79 m, stopped 66 ms after the hit, not stunned. Readings: (a) the long throw ran into a solid right away (a scene problem; reading 3, walls stop throws) → PASS by the parallel run; (b) a fast hit that barely throws → FAIL. The kit does not record a wall for this run. | (if b) a fast hit takes HP but the Ninja barely moves |
| C7-PASS-BY-NINJA / -BRUTE | PASS | 1.0 m gap: no hit | |
| C7-NEAR-PASS-NINJA / -BRUTE | PASS (ruling D2) | gap 0.20-0.24 m: body hit 19 HP (parallel run). Alone Brute run: sampled gap 0.34 m, scene not met | |
| C7-EDGE-NINJA / -BRUTE | PASS | edge contact: hit, thrown to the side | |
| C7-AFTER-STOP-NINJA / -BRUTE | PASS | no hit after the beam stopped, no pass-through | |
| C7-ONCE-BRUTE | PASS | 3 meetings, 1 body hit | |
| C7-ONCE-NINJA | INCOMPLETE | Both runs: 6-7 meetings in one press; a 19 HP body hit, then a **4 HP** drop ~310 ms later (Ninja moved 2.2-2.5 m). The kit counts the 4 HP drop as a second hit. Readings: (a) feet-beam damage (4 HP is the beam tick seen in verify 1, C4-STEEPER; a body hit at ≥13 m/s would take ≥16 HP) → PASS; (b) a second body hit in the same press → FAIL. The size points to (a). Ruling INC passed this line in verify 1 only as "scene not met". | (if b) two body hits in one press |
| C7-NEW-PRESS-NINJA / -BRUTE | PASS | new press: new body hit | |
| C7-TOUCHING-BRUTE | PASS | touching at the press: 13 HP (D6) | |
| C7-BESIDE-BRUTE | PASS (ruling C7b) | 13 HP graze, throw 0.21-0.24 m: as ruled | |
| C7-MIN-1HP | PASS | 27 runs, every hit ≥ 1 HP | |
| **C7-STUN** | **PASS** (was FAIL) | 23 hits, all stunned from where they stopped (4 wall runs left out). C1-SQUARE-BRUTE now stunned after the stop | |
| CL1-BODY-FIRST-BRUTE, CL1-FLASH-BRUTE, CL2-FLASH-ON-SW-BRUTE | PASS | as in 007c (parallel run) | |
| CL2-ENEMY-FIRST-BRUTE | INCOMPLETE | Alone: the Brute never landed first (scene not met; the FLASH line too). Parallel: FAIL, ki kept falling 18 with the keys held after the Brute's hit, then a body hit: the same pattern as the Ninja line ruled "as in 007c". Verify 1 alone: PASS. | |
| CL2-ENEMY-FIRST-NINJA, CL2-FLASH-ON-SW-NINJA | PASS (ruling INC) | same as verify 1 and the base build | |
| C8-LIE-LEVEL, C8-TILT-STEEP | PASS | lying by the measure on every frame (E 1.21 vs 3.24 standing; steep 1.03 vs 1.82) and by look | |
| C8-HEAD-FIRST (manual) | PASS | `pose-lie-level-*`, `pose-tilt-steep-*`: head toward the crosshair, legs toward the beam | |
| C8-UPRIGHT-AGAIN | PASS | upright 104 ms after key-up | |
| C8-SUPERMAN (L1, manual) | INCOMPLETE (arms only) | Legs: both straight, side by side, equal length on every frame. No walking steps: the figure's red pixel count is the same on all 3 level frames (1419/1422/1423) and all 3 steep frames (548), where a walk cycle would change it → PASS. Arms: seen from behind, both arms show as short stubs beside the head pointing toward the aim; foreshortening hides whether they reach **past** the head. Readings: (a) past the head → PASS; (b) short of the head → FAIL. The camera only sees it from behind. | |
| C8-BODY-WALL | PASS | 0.41 m, same as base | |
| C9-TC-CTRL-SPACE, C9-TC-RUN, C9-TC-POSE | PASS | Test Character: 0 m, `speed: 6.00`, frames unchanged | |
| G1, G2, G3 | PASS | Vitest 619/619, no browser; new tests named for angle, speed damage and meeting (names cannot show what a test checks) | |
| G4 | PASS (ruling INC) | 15 earlier names gone (10 `tests/body-hit.test.ts`, 5 `tests/feet-beam-combat.test.ts`); verify 1 had 14 | |
| errors (every part) | PASS | no page errors, console errors or audio calls | |
| O1 old checks (frozen, `?character=test`) | PASS | 114 PASS, 0 FAIL, 0 SETUP, 14 REPLACED, run alone (`old-checks/out/20261210-210643-p4611/summary.md`) | |

## Notes
- The first old-check run is void: my cleanup closed its browser during group 005. Re-run alone.

## Not covered
- Straight-down dive in play (D8, unit tests only). Throws that end in a wall. Real sound (logs only). Superman arms seen from the side (no side camera).
