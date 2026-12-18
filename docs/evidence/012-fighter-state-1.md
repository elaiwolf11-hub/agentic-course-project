# 012 fighter state: verify run 1
**Verdict: PASS-PENDING-RULINGS** (no FAIL; 1 INCOMPLETE: C4-TEST-READ)

- Commit under test: `ae46d64` (ae46d647e5e0a7a37cccc1202d73f041f8d6e8e2), branch `refactor/012-fighter-state` (local). Starting commit: main `b5e23ba`.
- Spec version 3 (rulings W1-W18 applied). Date 2026-12-18. Evidence: `checks/agentic-course-project/012-fighter-state/.ev-1/`.
- Both commits built and played from archive copies under `agents/tester/work/012-ae46d64-v1-*`. REPO `git status` unchanged before and after.

## C1. The game plays as on b5e23ba
| Check | Result | Evidence |
|---|---|---|
| C1-TEST-NEW / C1-BUILD-NEW | PASS | npm test exit 0, build exit 0 (`prep.log`) |
| C1-TEST-BASE / C1-BUILD-BASE | PASS | exit 0 |
| C1-VITEST-NEW | PASS | 852 tests, 852 passed, none skipped |
| C1-TRACE-FILE | PASS | `tests/fight-trace.test.ts` byte for byte as at b5e23ba (W4) |
| C1-TRACE-DATA | PASS | `tests/__traces__` same files; no commit since b5e23ba touches them |
| C1-TRACE-RAN | PASS | both fight-trace tests ran and passed |
| C1-TRACE-HELPERS | INFO | `tests/fightSetup.ts`, `tests/helpers.ts` unchanged; `vite.config.ts` +2 lines |
| C1-TESTS-KEPT | PASS | all 843 test names of b5e23ba still there |
| Part P, 8 parts, 63 scenes (PLAY, SOUND, PICTURE each) | PASS | 189 scene lines PASS: blows 27, ki 33, beam 27, enemies 18, tc 30, stickman 30, runover 15, tcrunover 9 (`play-*.log`). F3 lines and HUD text the same at every step (W1 A: numbers exact) |
| P-<part>-ERRORS (8) | PASS | no uncaught or console error; no AudioContext, no sound on either game |
| X-LOCK, X-OK (8 each) | PASS | fake lock held on both games; every debug call answered ok |
| K-SAME (control) | PASS | blows, beam, runover: b5e23ba against itself, every line PASS |
| K-SENSE (control) | PASS | changed random numbers: spawns PLAY FAIL, as it must |
| O1-SAME-RESULTS | PASS (after re-run alone) | see below |

**Old checks (Test Character).** Full runs side by side (`old-new-sidebyside/`, `old-base-sidebyside/`, `old-compare-sidebyside.log`): 123 of 129 lines the same status, 6 different:
- Unit-test lines 001-27, 002-23, 003-33, 004-40, 005-H1: FAIL on the **starting commit** b5e23ba, PASS on ae46d64. Cause: on b5e23ba the fight-trace test "Spirit Warrior's fight, every move, second by second" timed out at 5000 ms while other runs were going (`old-base-sidebyside/unit-tests.log:37`). It passed in prep on b5e23ba.
- 002-13 (002 superhuman jump, short runs on the box top): FAIL on ae46d64 ("stay on top false", start x 0.22 z -6.52 BL), PASS on b5e23ba (`old-new-sidebyside/002-13-short-runs.json`). This measures timed movement.
- Both are timing-sensitive and came from side-by-side runs, so group 002 (which also re-runs the unit tests) was re-run alone on each commit, one after the other: 32 lines on each, **same status on all 32** (002-13 PASS on both, 002-23 PASS on both: 852 and 843 tests). `old-new/`, `old-base/`, `old-compare.log`. 002-13 last passed side by side on b5e23ba; alone it passes on both commits.
- Measured value text differs on 15 of 32 lines (63 of 129 in the full run): times, counts and positions that vary between two runs of the same commit (for example 002-13's double jump 2.64 to 2.66 across runs). Per W11 B these get the verdict only.
- O1-004-stuck: INFO, same on both (0 times).
- Groups 001, 003, 004, 005 were not re-run alone; their game lines had the same status side by side, only their shared unit-test line differed, and that line passes on both when run alone.

## C2. One record per Character
| Check | Result | Evidence |
|---|---|---|
| C2-PROBE-RAN | PASS | probe ran at both commits |
| C2-PROBE-SENSE (control) | PASS | at b5e23ba: changing fields in SpiritFighter 5, FeetBeamMove 6, BodyHits 6; run overs: Spirit Warrior 8, Test Character 7 |
| C2-MOVE-CLASSES | PASS | no field of SpiritFighter or FeetBeamMove changed. BodyHits is gone: `src/sim/bodyHit.ts` now holds only functions on a `BodyHitsState` (bodyHit.ts:50-158). W7 A: its successor and the new `PunchSlashMoves` show no changing field (C2-OTHER-CLASSES) |
| C2-COMBAT-FIELDS | PASS | changing Combat fields at ae46d64: `fighterNow`, `spawner` only (b5e23ba: healthNow, moveClock, hits, trail, runOverLeft, flying, cooldowns, slashList, spawner). W8 A, W10 A |
| C2-OTHER-CLASSES | PASS | BruteFight, NinjaFight, NinjaActor, NinjaBody, BruteActor, BruteBody: all Enemy-owned (reading 5) |
| C2-FIELD-WRITES | PASS | 15 writes: `fighterNow` (combat.ts:121, 370), `spawner` (combat.ts:252, 277, 279, 304, 372), set-up of options and helpers (combat.ts:57-65, never changing in the probe). No `#private` field, no module-level `let`. W13 A |
| C2-RECORD-FOUND | PASS | the probe followed `Combat.fighterNow`, a `FighterState` (fighterState.ts:38), present at every step of both fights |
| C2-RECORD-ROWS | PASS | every Fighter row is a field: health, trail, hitsTaken, cooldowns, slashes, moveClock, flying, runOverLeft, combo, lastBlowPushed, ki, kiBlasts, nextKiBlastId, beam (on, timers, held, broken, throwsSeen), bodyHits (hitThisPress, stunOnLanding, settling) (fighterState.ts:19-62); all 21 seen at run time (`record-keys.txt`). W9 B |
| C2-NEW-RECORD | PASS | no record given back changed after a later step; new record object on 4303 (Spirit) and 3800 (Test) steps |
| C2-RUNOVER-CARRY | PASS | ae46d64 `afterRunOver` (fighterState.ts:104-117) resets health, trail, cooldowns, slashes, combo, ki, kiBlasts, beam on and timers, bodyHits, and keeps everything else; b5e23ba `finishRunOver` (combat.ts:378-388), `runOverReset` (spiritFighter.ts:181-186, feetBeamMove.ts:99-103, bodyHit.ts:147-151) reset the same set. Beam held, broken, throwsSeen, hitsTaken, lastBlowPushed and nextKiBlastId carry across on both. Run-over countdown in the record (fighterState.ts:52). Run-over scenes in part P all PASS. W17 B, W18 A |
| C2-CLASS-FILES | INFO | Combat, SpiritFighter, FeetBeamMove in the same files; BodyHits gone (was bodyHit.ts) |

## C3. Plain, read-only data
| Check | Result | Evidence |
|---|---|---|
| C3-TYPE-FOUND | PASS | one exported `FighterState`: `src/sim/fighterState.ts` (W16 A) |
| C3-CHECKER-CONTROL (control) | PASS | every stand-in caught, the plain one passed |
| C3-PLAIN-RUNTIME | PASS | only plain values at every step of both fights |
| C3-CLONE | PASS | `structuredClone(record)` deep-strict-equal at every step, both fights |
| C3-NO-PHYSICS | PASS | physics-like names: `kiBlasts[].position`, `slashes[].position` (a shot's own position, W2 A), `bodyHits.settling` (Map of Enemy id to a Vec3, the spec table's "settling" row; not the Character's own body, position or velocity), and the `bodyHits` name itself. No handle (W15 B) |
| C3-TYPES-CONTROL (control) | PASS | control refused (TS2322), mutable stand-in accepted, read-only stand-in refused; 0 errors outside the probe |
| C3-TYPES-TOP | PASS | 15 of 15 top-level assignments refused |
| C3-TYPES-NESTED | PASS | 54 of 54 nested changes refused (W3 B) |

## C4. Two fighters never share state
| Check | Result | Evidence |
|---|---|---|
| C4-TEST-FOUND | PASS | `tests/fighter-state.test.ts`: 9 tests, 9 passed |
| C4-TEST-READ | **INCOMPLETE** | see below |

**C4-TEST-READ: a line that reads two ways.** The test "criterion 4: a fight steps one fighter, and the other fighter's record stays exactly as it was" (fighter-state.test.ts:142-152) holds two records in two fights, keeps a `structuredClone` of the other's record, plays the whole move list on the first fight, then checks the other record is the same object and deep-equal to its copy. Its last check (line 151) compares the stepped fighter's record with the **other** fighter's record, not with the stepped fighter's own record before the step.
- Reading A: the test must itself show that the stepped record changed. Line 151 would also pass if the stepped fighter never changed (a fresh record differs from a mid-combo one). Under A this line is FAIL.
- Reading B: it is enough that the stepped fighter really changes during the test. It starts fresh and plays every Spirit Warrior move, and the probe saw the record change on 4303 steps of the same moves. Under B this line is PASS.
- The other test (lines 154-166, two fights stepped in turn equal each fighter alone) does not settle it either way.

## C5. File sizes
| Check | Result | Evidence |
|---|---|---|
| C5-COMBAT-SIZE | PASS | `src/sim/combat.ts` 375 lines (389 at b5e23ba). W5 A |
| C5-SRC-SIZES | PASS | 6 files added or changed under `src/`, largest 375; none at 400 or more |

## Other
| Check | Result |
|---|---|
| X-CLEAN | PASS: probe files removed from both copies |
| Clean-up | PASS: no `chrome-headless-shell`, nothing on the kit's ports, REPO status same as before |

## Not covered
- How the game sounds through speakers (sound checked as the list of sounds started: none on either game).
- The real GPU picture in headed Chrome or Edge, the published site and the installed app.
- Scenes outside the fixed set: elsewhere on the stage, long runs, more than one Enemy of a kind.
- Two players in the game: the second record exists only in the builder's test, read by hand.
