# 007a-3 Ctrl moves: verify round 2 (SHORT RE-CHECK)

**Verdict: PASS**

This was a short re-check, not a full run. It covered only the 6 lines that were INCOMPLETE in round 1, spec readings 19-22, and install, tests, build and smoke. Old checks were not run.

Branch `feat/007a-3-ctrl-moves`, commit `3902f03` (spec v6). 2026-12-09.
- `src/` unchanged since round 1 (07b98a7): `git diff --stat 07b98a7 3902f03` lists only `docs/log.md`, the spec, and `tests/combat-controls.test.ts` (+23).
- Evidence: `reports/agentic-course-project/007a-3-ctrl-moves-2/` (sw.log, tc.log, sw/, tc/, init.log).

## Install, tests, build, smoke
| Step | Result | Evidence |
|---|---|---|
| npm ci | PASS | init.log |
| npm test | PASS | 419 passed (419) |
| npm run build (tsc + vite) | PASS | built, chunk-size warning only |
| smoke | PASS | HTTP 200, page has `id="app"` and `id="fps"` |
| repo git status before = after | PASS | unchanged |

Deviation: `init.ps1` was not run as-is. Its smoke uses port 4173, which another tester's preview server (`work/r4-repo`) holds, so its smoke would have hit the wrong server. The same steps were run by hand, and the smoke ran on port 4503 with init.ps1's own three checks. Nothing was left listening on 4503.

## The 6 round-1 INCOMPLETE lines
Browser parts sw (4501) and tc (4502) ran at the same time: sw 53 PASS / 0 FAIL / 1 INCOMPLETE, tc 53 / 0 / 1. The only INCOMPLETE line in each is K1-real (by design).

| Check | Reading | Result | Evidence |
|---|---|---|---|
| SW-K1-real | 19 | PASS | Headless still can't close a tab, so the browser line is INCOMPLETE by design. Reading 19 accepts the hand check plus the unit test. "blocks Ctrl+W and Ctrl+Space once each while captured" passes (419/419). |
| TC-K1-real | 19 | PASS | same |
| SW-C2-DR | 20 | PASS | Peak 32.4 m/s and 1 charge in all 4 tries. Plain 12.79 / 13.31 m, Ctrl 13.13 / 12.59 m. The kit itself read PASS this round. |
| SW-C2-DO | 20 | PASS | Peak 32.4 m/s, 1 charge. Plain 12.79 / 13.31 m, Shift then Ctrl 13.12 / 13.14 m. Kit PASS. |
| TC-M7B | 21 | PASS | Brute scene: 2 counted Cmd + left click tries at 1.04-1.05 m, both 0 damage. Plain left click landed 2/2 (10 HP each). Unit test "left click with Cmd held does not punch" passes. |
| TC-C2-W14 | 22 | PASS | In game, combo 0→0 in both orders. The Test Character's combo line does not count blows, so this shows nothing. Unit test "Ctrl counts at button down (reading 17)" covers both orders and passes. |

Readings 21-22 name a unit test as the evidence, so I confirmed by name and by run that those tests exist and pass. I did not judge any game behaviour from source.

## INFO
- SW-C2-W14 (reading 17): combo 0→0 for Ctrl down, button down, Ctrl up, button up; 0→1 for button down, Ctrl down, button up. Matches reading 17.
- F-W15 (reading 18), both Characters: lock none→CANVAS, combo 0→0.
- SW-FIGHT: 247 s. Ctrl+left 0/3 landed, Cmd+left 0/3, plain left 3/3, right 2/2, Ctrl+right 3/3.
- TC-FIGHT: 246 s. Ctrl+left 0/3, Cmd+left 0/2, plain left 2/2, right 1/1, Ctrl+right 2/2.

## Cleanup
No chrome-headless-shell is running and no process listens on 4501, 4502 or 4503. Port 4173 (another tester's server) was not touched.
