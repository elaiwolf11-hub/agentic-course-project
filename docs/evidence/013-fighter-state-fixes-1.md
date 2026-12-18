# 013 fighter state fixes: verify 1
**FAIL** (1 FAIL: C4-ONE-EDIT; every other line PASS or INFO; 0 INCOMPLETE)

Commit under test: `d9493dd` on `refactor/013-fighter-state-fixes` (spec 013 v3, wording rulings W1-W17). Starting commit: main `ebf7c9c`. Built and played from archive copies; REPO untouched. Date 2026-12-18.

## Results
| Check | Result | Evidence | What the user / a future builder would experience |
|---|---|---|---|
| C1-TEST-NEW / C1-BUILD-NEW / -BASE | PASS | `npm test` and `npm run build` exit 0 on both commits | |
| C1-VITEST-NEW | PASS | 857 tests, 857 passed, none skipped | |
| C1-TRACE-FILE | PASS | `tests/fight-trace.test.ts` byte for byte as at ebf7c9c (W2) | |
| C1-TRACE-DATA / C1-TRACE-RAN | PASS | traces same files, no commit touching them; both fight-trace tests ran and passed | |
| C1-TESTS-KEPT | PASS | all 852 test names of ebf7c9c still there | |
| C1-TESTS-UNCHANGED | PASS | only change: in the criterion-4 test, `tests/fighter-state.test.ts:148` keeps the stepped fighter's record from before its steps, `:152` a comment, `:153` the new last check. Allowed by W5 | |
| C1-RECORD-STEPS | PASS | 8103 steps (Spirit Warrior 4303, Test Character 3800, 8/7 run overs): 0 differ | |
| C1-CONFIG | INFO | test config and packages unchanged | |
| O1-SAME-RESULTS | PASS | frozen old-check script on the Test Character: 129 lines each side, same status on all 129, 0 different; measured value text differs on 62 lines (not judged, W3) | |
| O1-004-stuck | INFO | same non-PASS on both commits (no stuck Brute seen); not a 013 failure | |
| Part P (blows, ki, beam, enemies, tc, stickman, runover, tcrunover) | PASS | every PLAY, SOUND, PICTURE, ERRORS, X-LOCK, X-OK line PASS | |
| K-SAME | PASS | blows, beam, runover: starting game against itself, every line PASS | |
| K-SENSE | PASS | other random numbers: spawns FAIL on PLAY from step 3, so the comparison sees a change | |
| C2-TEST-FOUND | PASS | present under its name, passing | |
| C2-LAST-CHECK | PASS | `tests/fighter-state.test.ts:153` compares the stepped fighter's record with `oneBefore` (`:148`, its own record before its steps); the other fighter's checks `:150-151` kept | |
| C2-MUTANT-CONTROL / C2-MUTANT | PASS | stepped fighter's steps taken out: the test fails at line 153, its last check; restored | |
| C3-FUNCS-FOUND / PROBE-RAN / PROBE-CONTROL | PASS | both exported in `src/sim/fighterState.ts`; probe ran on both; control sees a changed Run over on 41 inputs | |
| C3-INITIAL | PASS | `initialFighterState()` deep-equal to ebf7c9c | |
| C3-RUNOVER | PASS | `afterRunOver` on 152 inputs: 0 differ | |
| C3-RULES / C3-EXTRA | INFO | 0 values differ in rule; new object each call; top-level key order differs (not counted, W6); input left untouched 152/152 | |
| C4-KEY-PLACES | PASS | each value's start value and Run-over rule stated once: `src/sim/fighterState.ts:66-73` (Combat's own), `src/sim/punchSlashMoves.ts:15-18`, `src/sim/spiritFighter.ts:35-45`, `src/sim/feetBeamMove.ts:36-42` (beam as one value, W8). Other `name:` lines are uses in play (W9) | |
| C4-BUILT-FROM-TABLES | PASS | `FighterState` (`fighterState.ts:84`), `initialFighterState()` (`:92-94`), `afterRunOver()` (`:97-99`), `PunchSlashPart` (`punchSlashMoves.ts:21`), `BeamPart` (`feetBeamMove.ts:44`), `SpiritPart` (`spiritFighter.ts:24`) are all built from the tables (W10, W16) | |
| C4-ONE-EDIT-CONTROL | PASS | probe with no value added fails on both commits; passes at ebf7c9c with values written by hand in their three places | |
| **C4-ONE-EDIT** | **FAIL** | Two values (`k013Fresh` 41 afresh, `k013Kept` 42 kept) added in one place to Spirit Warrior's table: `tsc` refuses, TS2739 at `src/sim/spiritFighter.ts:104` (the move's code that builds its part of the record lists the values one by one). The probe cannot run. Same pattern in the punch/slash code (`punchSlashMoves.ts:28`) and the beam code (`feetBeamMove.ts:109`). Added instead to Combat's own table (`fighterState.ts:66-73`): `src/` compiles and the probe passes (start 41/42; after Run over 41 and the played value), but `tsc` also refuses at `tests/fighter-values.test.ts:24` and `:64` (hand-written whole records in the builder's test). | A developer who adds a new value to a move's table (the spec's example, a buff timer) must also edit that move's code in a second place before the game builds. "A new value is one edit" (behaviour 3) does not hold for the move tables. Possible second reading, for the user: if the move's own code that hands back its part is counted as a place that "uses" the value (W9), this line could pass; checks.md lists "a function" needing a second edit as FAIL, so I report FAIL. |
| C5-DIRECTIVES | PASS | one new `@ts-expect-error`, `tests/fighter-values.test.ts:85`, on a value given a start value and no Run-over rule (W11) | |
| C5-REAL-1 | PASS | directive taken out: `tsc` TS2741 at line 86, "Property 'afterRunOver' is missing", i.e. the missing Run-over rule | |
| C5-CAUGHT-1 | PASS | the type check (`tsc`, run by `npm run build`) fails; `npm test` does not. W12 B rules the type check is enough | |
| C5-OWN-PROBE | PASS | a value with a start value and no rule in Combat's own table: `tsc` refuses at that entry (TS2741, `fighterState.ts:31` in the copy). With a rule: `src/` accepts it (the only errors are the hand-written records in `tests/fighter-values.test.ts`, see C4-ONE-EDIT). In Spirit Warrior's table, no rule is also refused | |
| C6-SRC-SIZES | PASS | 6 files added or changed under `src/`, largest 202 lines (`spiritFighter.ts`); none at 400 or more | |
| X-CLEAN | PASS | every trial change log says restored; no probe files left in the copy | |
| Clean-up | PASS | no `chrome-headless-shell` or node of this round; kit ports free; REPO `git status --short` unchanged | |

## Spec lines with two readings
- Behaviour 3 / criterion 4, "A new value is one edit": whether a move's own code that hands back its part of the record, naming each value, is a second place. Reported FAIL by checks.md's rule; the user may rule otherwise.
- Whether a builder test that writes whole records by hand (`tests/fighter-values.test.ts:24`, `:64`) counts against "one edit". Criterion 4 speaks of `src/` only; recorded, not judged.

## Not covered
- How the game sounds through speakers (sounds checked as a list).
- The real GPU picture in headed Chrome/Edge, the published site and the installed app.
- Scenes outside the fixed set (elsewhere on the stage, long runs, several Enemies of a kind).
- Run over on records no fight reaches: only the kit's inputs; text values not moved.
- Types with no run-time value: read, not compared.
- A co-op player (the game has one Character).
