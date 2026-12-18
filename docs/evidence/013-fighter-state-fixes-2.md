# 013 fighter state fixes: verify 2
**PASS** (0 FAIL, 0 INCOMPLETE; every line PASS or INFO)

Commit under test: `311ecd0` on `refactor/013-fighter-state-fixes` (spec 013 v3, wording rulings W1-W17). Starting commit: main `ebf7c9c`. Built and played from archive copies; REPO untouched. Date 2026-12-18. Evidence: `checks/agentic-course-project/013-fighter-state-fixes/.ev-2/`.

## Results
| Check | Result | Evidence | What the user would experience |
|---|---|---|---|
| C1-TEST/BUILD, NEW and BASE | PASS | `npm ci`, `npm test`, `npm run build` exit 0 on both commits | |
| C1-VITEST-NEW | PASS | 858 tests, 858 passed | |
| C1-TRACE-FILE / -DATA / -RAN | PASS | trace test byte for byte as at ebf7c9c; traces unchanged; both trace tests passed | |
| C1-TESTS-KEPT | PASS | all 852 test names of ebf7c9c present | |
| C1-TESTS-UNCHANGED | PASS | only `tests/fighter-state.test.ts` changed, the criterion-4 test's last check (W5); file unchanged since round 1 | |
| C1-RECORD-STEPS | PASS | 8103 steps (4303 / 3800, run overs 8/7): 0 differ | |
| C1-CONFIG | INFO | unchanged | |
| O1-SAME-RESULTS | PASS | full side-by-side run: 125 same, 2 different status (O1-004-18, O1-004-33a: FAIL on the *starting* commit, PASS under test, spawn 14.96 m vs limit 15) and 2 SETUP on the starting side (004-3, 005-D1). Groups 004 and 005 re-run alone on both commits: 43 same status, 0 different, 0 SETUP. Value text differs on 24 lines (W3, not judged) | |
| O1-004-stuck | INFO | same INFO on both commits | |
| Part P (blows, ki, beam, enemies, tc, stickman, runover, tcrunover) | PASS | every line PASS | |
| K-SAME / K-SENSE | PASS | starting game against itself all PASS; other random numbers: spawns FAIL from step 3 | |
| C2-TEST-FOUND / C2-LAST-CHECK | PASS | test unchanged since round 1: last check compares the stepped fighter with its own record from before its steps | |
| C2-MUTANT-CONTROL / C2-MUTANT | PASS | stepped fighter's steps taken out: fails at line 153, its last check; restored | |
| C3 (funcs, probe ran, control, initial, run over) | PASS | `initialFighterState()` deep-equal; `afterRunOver` on 152 inputs: 0 differ; control sees a change on 41 | |
| C3-RULES / C3-EXTRA | INFO | 0 leaves differ in rule | |
| C4-KEY-PLACES | PASS | values stated once in their tables: `fighterState.ts`, `punchSlashMoves.ts:15-18`, `spiritFighter.ts:35-45`, `feetBeamMove.ts:35-41` (W8, W9) | |
| C4-BUILT-FROM-TABLES | PASS | record type, start record, Run over and each move's part type built from the tables (W10, W16) | |
| C4-ONE-EDIT-CONTROL | PASS | probe with no value fails on both; passes at ebf7c9c with values written by hand in three places | |
| **C4-ONE-EDIT** | **PASS** | Same probe as round 1: `k013Fresh` (41, afresh) and `k013Kept` (42, kept) added in one place to Spirit Warrior's table; `tsc` exit 0 (the part type file included) and the probe test passes. Same two values added instead to the punch/slash table and to the beam table: both also pass. No other edit | A developer adds a value to a move's table in one place and the game builds and starts/keeps it correctly |
| C5-DIRECTIVES / C5-REAL-1 | PASS | one new `@ts-expect-error`, `tests/fighter-values.test.ts:105`; taken out: TS2741 at 106, "Property 'afterRunOver' is missing" (W11) | |
| C5-CAUGHT-1 | PASS | the type check (`tsc`, run by `npm run build`) fails; `npm test` does not. Ruled enough by W12 | |
| C5-OWN-PROBE | PASS | a value with no Run-over rule in Spirit Warrior's table: `tsc` refuses, TS2741 at that entry (`spiritFighter.ts:39` in the copy); with a rule: `tsc` exit 0 | |
| C6-SRC-SIZES | PASS | 6 files changed under `src/`, none at 400+ lines | |
| X-CLEAN / Clean-up | PASS | every trial change restored; no `chrome-headless-shell`; kit ports free; REPO `git status --short` unchanged | |

## Spec lines with two readings
- None open: round 1's question on "one edit" is moot, the move code needs no second edit now.
- Builder tests writing whole records by hand: the round-1 hand-written records no longer block a new value in the tables tried (tsc exit 0).

## Not covered
- How the game sounds through speakers (sounds checked as a list).
- The real GPU picture in headed Chrome/Edge, the published site and the installed app.
- Scenes outside the fixed set (elsewhere on the stage, long runs, several Enemies of a kind).
- Run over on records no fight reaches: only the kit's inputs; text values not moved.
- A co-op player (the game has one Character).
