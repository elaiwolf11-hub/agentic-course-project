# 012 fighter state: verify run 2 (SHORT RE-CHECK)
**Verdict: PASS** (short re-check: no old checks run)

- Commit: `6c4c79d` (6c4c79d1863bf757696d7ffd19a1fe007240b6d9), branch `refactor/012-fighter-state` (local). Spec version 4 (C4-TEST-READ ruling under "Verify rulings"). Date 2026-12-18.
- Last full run: `012-fighter-state-1.md` on `ae46d64`. `git diff --name-status ae46d64 6c4c79d`: only `docs/log.md` and `docs/specs/012-fighter-state.md`. No file under `src/` or `tests/` changed.
- Built and run from an archive copy (`work/012-6c4c79d-r2-src`). Evidence: `checks/agentic-course-project/012-fighter-state/.ev-2/`. REPO `git status` the same before and after.

| Check | Result | Evidence |
|---|---|---|
| Install (`npm ci`) | PASS | exit 0 (`prep.log`) |
| Tests (`npm test`) | PASS | exit 0, 852 passed (852) (`test-new.log`) |
| Build | PASS | exit 0 |
| Smoke: parts blows and ki against b5e23ba | PASS | 60 of 60 lines PASS, no errors, no sound; fake pointer lock held on both games (`play-blows.log`, `play-ki.log`) |
| C4-TEST-FOUND (criterion 4) | PASS | `tests/fighter-state.test.ts` byte for byte as at ae46d64; 9 passed (9) |
| C4-TEST-READ | PASS | Spec v4 ruling: reading B for 012. The fighter being stepped really changes during the test (run 1 evidence); the test file is unchanged. Under the ruling, the next update must fix the test's last check (fighter-state.test.ts:151) so it compares the stepped fighter with its own record before the step. |
| Clean-up | PASS | no `chrome-headless-shell`, the kit's ports free, REPO unchanged |

Not run (short re-check): old checks, the other play parts, the code probes. They are unchanged from run 1 because `src/` and `tests/` did not change.
