# 007a-spirit-warrior-moves — short re-check 3, report 4

**This was a short re-check, not a full run.** Only install, tests, build, smoke and the unit-test count lines ruled in spec v5 were run. No 007a browser checks and no other old checks.

**Verdict: PASS.**

- Code: branch `feat/007a-spirit-warrior-moves`, HEAD `9a033f6`. Spec v5. Date 2026-12-08.
- Fresh `git clone` at `9a033f6` in `agents/tester/work/r4-repo`. The repo checkout and the dev server on 4300 were not touched.
- `git diff --stat 860a3ac 9a033f6`: only `docs/log.md` and `docs/specs/007a-spirit-warrior-moves.md`. **No file under `src/` changed** since the last full run (860a3ac, report 3).

| Check | Result | Evidence |
|---|---|---|
| Install (`npm ci`) | PASS | `init-007a-r4.log` |
| Tests | PASS | 48 files, 407/407 tests, no timeout |
| Build (`tsc` + build) | PASS | built, no error |
| Smoke (preview on 4173) | PASS | `id="app"` and `id="fps"` found; `init.sh OK` |
| 001-27, 002-23, 003-33, 004-40, 005-H1 (unit-test count lines) | PASS | ruled Pass in spec v5 ("Rulings after verify round 2"); this run also 407/407, including `tests/double-jump.test.ts` |

Nothing left running: the init script stopped its preview server; port 4173 shows only TIME_WAIT.
