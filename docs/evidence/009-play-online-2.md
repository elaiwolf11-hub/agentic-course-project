# 009 the game has a public link: short re-check 2
**This was a short re-check of a ruling, not a full round.** No old checks run.

**Verdict: PASS** (6 of 6 ruled lines PASS, 0 FAIL, 0 INCOMPLETE; C8 still owed after the merge)

Commit c9d4855 (branch feat/009-play-online, local only), spec version 5, reading 10. Starting commit 84e8626. Date 2026-12-15. Built and run only in tester copies (`work/009-c9d4855-v2-*`); REPO `git status` empty before and after.

No file under `src/` changed since the last full run (verify 1 on 6e0991a): `git diff 6e0991a c9d4855` touches only `docs/evidence/`, `docs/log.md`, the spec.

## Install, tests, build, smoke (commit under test)
| Check | Result | Evidence |
|---|---|---|
| install + build (`npm ci`, `npm run build`) | PASS | exit 0 (`.ev/prep.log`) |
| tests (`npm test`) | PASS | 86 files, 826 tests passed (`.ev/test-new.log`) |
| smoke (`init.ps1`) | PASS | exit 0: "install, tests, build and smoke test all passed" |

## The 6 ruled lines (reading 10)
In every visit the Brute and the Ninja were erased first with the game's own keys (Delete, Insert), after the capture click, at c9d4855 and 84e8626 alike.

| Check | Result | Evidence |
|---|---|---|
| C3-DEV-PLAYS | PASS | `localhost:5173`: Spirit Warrior, moved 12.34, jump 2.16, 0 errors, 0 bad requests |
| C3-DEV-character-test | PASS | Test Character, moved 11.93, jumped over the line, same as before |
| C3-DEV-debug-1 | PASS | debug hooks shown, moved 8.54, jumped, same as before |
| C3-DEV-model-rodin | PASS | model file loaded, moved 2.45, jumped, same as before |
| C3-PREVIEW-debug-1 | PASS | `localhost:4173`: moved 10.34, jumped, same as before |
| C3-PREVIEW-model-rodin | PASS | moved 10.21, jumped, same as before |

Round 1 read 0.01 to 0.02 while a Brute hit him; with the enemies erased he jumps 2.16 at both addresses. This matches reading B of round 1 and the user's ruling.

## Outside this re-check (not verdicts)
- Init lines comparing to the starting commit: `init.ps1` at 84e8626 exited 1 this time, on a timed-out old test (`tests/brute-chase.test.ts:117`, 5000 ms limit); round 1 it exited 0. The starting commit's code, not 009's; likely a slow-machine timeout. `init.sh` was not reached (port 4173 still held by the base copy's preview, which I then stopped). Not in this re-check's scope.
- C8 public link: owed after the merge.
- Not covered as in report 1.
