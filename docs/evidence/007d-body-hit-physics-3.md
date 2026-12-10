# 007d body hit physics: short re-check 3

**This was a short re-check**, not a full run: only the checks behind the 5 INCOMPLETE lines of report `007d-body-hit-physics-2.md` and the spec v7 "Verify 2 rulings" (ARMS, INC2), plus install, tests, build and smoke. No old checks.

**Verdict: PASS** (0 FAIL, 0 INCOMPLETE in scope)

- Branch `feat/007d-body-hit-physics`, commit `981604a` (spec v7). `git diff --stat 4d16a1c 981604a`: only `docs/log.md` and `docs/specs/007d-body-hit-physics.md`; nothing under `src/` changed since the last full run (verify 2, 4d16a1c).
- Parts run: `speed`, `touch`, `clash` in parallel (3 lanes), then `pose` alone (twice, see notes). Base yardsticks reused from verify 2.

## Results
| Check | Result | Evidence | What the user would experience (FAIL) |
|---|---|---|---|
| Init: install, tests, build, smoke | PASS | `init.ps1 OK`; Vitest 69 files, 619/619; smoke on 4173. Build into the tester's folder left the repo unchanged | |
| C6-SHORT-LONG-BRUTE | PASS | scene met: short hop 14 HP / 4.6 m; long run-up more HP (>25) and farther | |
| C6-SHORT-LONG-NINJA | PASS | short hop 14 HP / 8.0 m; long run-up more HP (>25) and farther | |
| C7-ONCE-NINJA | PASS (ruling INC2) | same pattern as verify 2: 7 meetings in one press, a 19 HP body hit, then a 4 HP drop 350 ms later (a beam tick by the ruling). The kit's raw line reads FAIL on that 4 HP drop | |
| C7-ONCE-BRUTE | PASS | 4 meetings, 1 body hit (19 HP) | |
| CL2-ENEMY-FIRST-BRUTE | PASS | scene met: the Brute hit first, ki fell 0 after it with the keys held, no body hit after | |
| CL1-BODY-FIRST-BRUTE, CL1-FLASH-BRUTE, CL2-FLASH-ON-SW-BRUTE | PASS | as in 007c | |
| C8-SUPERMAN (arms) | PASS (ruling ARMS) | frames match verify 2: legs straight and together, red px 1419/1422/1423 on the 3 level frames (no walk cycle), arms seen from behind as short stubs toward the aim | |
| C8-LIE-LEVEL, C8-UPRIGHT-AGAIN, C8-BODY-WALL | PASS | E 1.21 vs 3.17 standing; upright 101 ms after key-up; wall 0.41 m = base | |
| C8-TILT-STEEP | PASS | alone re-run: E 1.03 on all 3 frames (vs 1.82). See notes | |
| errors (speed, touch, clash, pose) | PASS | no page errors, console errors or audio calls; every debug hook answered ok | |

## Notes
- C8-TILT-STEEP, first pose run (alone): the first frame at 267 ms read "between" (E 1.10), the other two "lying" (1.03), so the kit gave INCOMPLETE. Re-run alone: all three frames lying (first at 291 ms). Flaky on the first frame only, which falls inside the lie-down time; counted by the re-run.
- Outside this re-check's scope, for the record: CL2-ENEMY-FIRST-NINJA read FAIL (ki fell 19 after the shuriken hit with the keys held) and CL2-FLASH-ON-SW-NINJA INCOMPLETE (no flash seen). The base build (007c, c2fbb30) shows the same pattern, and verify 1 ruling INC passed these lines "as in 007c". Not judged here.

## Not covered
- Old checks (short re-check). Superman arms seen from the side (no side camera; passed by the user's ruling). Real sound (logs only).
