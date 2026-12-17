# 010 install the game as an app: short re-check 2
**This was a short re-check, not a full verify round.** Ran only R4-TESTS-SAME (the INCOMPLETE line of `010-install-app-1.md`), judged by spec version 5 reading 10, plus install, tests, build and one smoke play visit. No old checks, no install/update/app/tab parts.

**Verdict: PASS** (5 checks run, 0 FAIL, 0 INCOMPLETE)

Commit a89f158 (feat/010-install-app, local), spec version 5. Starting commit e31926a. Built and served from a copy under `agents/tester/work/010-a89f158-v2-*`, port in 4740-4747. REPO unchanged (`git status` same before and after). Headless shell, temporary profile, muted, fake pointer lock. Nothing left running.

No file under `src/` (or `tests/`) changed since my last full run on 38f0626: `git diff 38f0626 a89f158` touches only `docs/evidence/010-install-app-1.md`, `docs/log.md` and the spec.

## Results
| Check | Result | Evidence | What the user would experience if failing |
|---|---|---|---|
| INIT-INSTALL (npm ci) | PASS | exit 0, `.ev/prep.log` | |
| INIT-TEST | PASS | 87 files, 833 tests passed | |
| INIT-BUILD, INIT-BASE-BUILD | PASS | both exit 0 | |
| R4-TESTS-SAME (W7 + reading 10) | PASS | `tests/publish.test.ts` against e31926a: the setup (build in memory, code-file filter, online address, build timeout) moved to `tests/builtGame.ts` with the same values; the one W7 line (files from `public/`); same test names; 17 expectations before and after. Reading 10 allows exactly this move. | |
| Smoke: X-ROOT-START, PLAYS, NO-MISSING, NO-ERRORS | PASS | "Spirit Warrior", 298 frames; moved 3.81 in 1 s, feet 2.17 after Space; sound attempts 0; no missing files, no console errors | |

The kit itself still prints R4-TESTS-SAME as INCOMPLETE (it only sees "file changed"); the PASS above is my judgment of that change against reading 10.

## Question: old checks 114 (009 round 1) vs 105 (010 round 1)
No checks were left out and none were counted another way. Both runs (`old-checks/out/20261215-203840-p4610` for 009, `20261217-182949-p4610` for 010) list the same 129 check ids with the same results: **114 PASS, 14 REPLACED, 1 INFO, 0 FAIL**, line for line identical. The "105 / 105" in `010-install-app-1.md` was my own counting error when writing that report; the correct figure is 114 PASS (plus 14 REPLACED). No check in the 114 is missing from the 010 run. That report's O1 line should read "114 / 114".

## Still MANUAL / not covered
Unchanged from report 1 (real install, app window, real Chrome and Edge, other OSes, the real public link).
