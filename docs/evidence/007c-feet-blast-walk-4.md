# 007c-feet-blast-walk, verify 4 (short re-check)

**This was a short re-check, not a full run.** It ran only the lines behind the round 3 failures, the v11 rulings R1-R6, and install, tests, build and smoke. No old checks ran.

**Verdict: PASS-PENDING-RULINGS** (0 FAIL, 1 INCOMPLETE: BH2-FREE-BRUTE throw distance)

- Repo `agentic-course-project-007c-checks`, detached HEAD 8bdad23 (tip of `feat/007c-feet-blast-walk`). Spec v11.
- `git diff a193261 8bdad23 -- src` is empty, so no file under `src/` changed since the last full run (round 3).
- init.ps1 OK (install, tests, build, smoke on 4173). Building into the tester folder left the repo unchanged.
- Unit tests G1-G4 PASS: 601 tests passed, and all 516 earlier test names still pass. A test's name cannot show what the test checks.
- Evidence: `checks/agentic-course-project/007c-feet-blast-walk/.ev-init.log`, `.ev-unit-r4.log`, `.ev-r4/probe-bh2.log`.

## Lines
| Check | Result | Evidence | What the user experiences (if not PASS) |
|---|---|---|---|
| Install / tests / build / smoke | PASS | init.ps1 OK | |
| G1-G4 unit tests | PASS | 601/601, 0 earlier tests lost | |
| L4-NO-CARRY | PASS (ruling R1) | Not re-measured; R1 rules the 2-3 frame drift out of judgment | |
| S5-ZERO-AIR | PASS (ruling R2) | Round 3 probe-s5 game-time numbers | |
| BH7-STUNNED-BRUTE / -NINJA | PASS (ruling R3) | Round 3 probe-bh | |
| BH7-NEW-PRESS-NINJA | not judged (ruling R4, next update) | | |
| BH8-MASH-BRUTE | PASS (ruling R5) | Round 3 probe-bh | |
| CL2-ENEMY-FIRST-BRUTE / CL2-FLASH-ON-SW-BRUTE | PASS (ruling R6) | Round 3 clash log; the unit test stands for it | |
| BH2-FREE-BRUTE: body hit | PASS | 3 of 3 tries: one hit of 25 at contact, Ctrl held | |
| BH2-FREE-BRUTE: stun from the stop | PASS | `stunned: yes` from the stop (350-433 ms after the hit) to 766-850 ms; the Brute did not move while stunned; it then showed `winding up`. About 0.42-0.48 s of stun seen | |
| BH2-FREE-BRUTE: throw distance | INCOMPLETE | Distance from the Brute at the hit to where it stops: **12.83 m, 11.67 m, 12.25 m** (the finisher's reference: 12 m) | One throw in three stopped 0.33 m short of 12 m |

## BH2-FREE-BRUTE probe
- Lane: from HOME (-30, -8) heading +x, Brute 5 m ahead, let go right before the press. HOME is 19 m from every solid, and the throw ended about 12 m out. Nothing stood in the path: no wall, box or Pillar, and the Brute slid straight along z = -8.
- The panel was recorded on every frame where its text changed (requestAnimationFrame). The longest gaps (300-416 ms) fall while the Brute stood still.
- Per try (ms after the hit):

| Try | Hit | Knocked until | Stops at | Stop distance | Stunned | Then |
|---|---|---|---|---|---|---|
| 0 | 25 | 367 ms | 367 ms | 12.83 m | 433-850 ms | winding up at 900 ms |
| 1 | 25 | 350 ms | 350 ms | 11.67 m (max 11.81) | 350-766 ms | winding up at 883 ms |
| 2 | 25 | 384 ms | 384 ms | 12.25 m (max 12.39) | 384-816 ms | winding up at 866 ms |

### INCOMPLETE: the throw distance
- Moment: a free Brute lunging (`jumping`) at Spirit Warrior meets the body hit.
- Reading A (a fixed threshold): the stop must be past the finisher's 12 m. Try 1 (11.67 m) fails. Measuring from one frame earlier would make the distance shorter, not longer.
- Reading B (as far as a finisher throws in the same scene): the finisher's 12 m was measured on a held Brute that was standing still. A free Brute lunging in may lose some throw to its own speed. The finisher was not measured on a free Brute, so this comparison is not available.
- Two of three tries pass under A. The task's line ("more than the finisher's 12 m") and criterion 11 ("at least as far as a finisher throws") both fit A for the tries that pass.

## Not covered
- Old checks (short re-check).
- A full run is not owed for `src/`, because nothing there changed. The rulings were applied to round 3 evidence.
- A real mouse pitch, and sound (only logged).
