# 007a-0-spirit-warrior, verify run 2 (short re-check)

**Verdict: PASS** (0 FAIL, 0 INCOMPLETE left. Run 1's open items are closed by the user's rulings and this run.)

- Build: branch `feat/007a-0-spirit-warrior`, commit b8609de (not pushed). Spec v5. Date 2026-12-07.
- Init script: `init.ps1 OK: install, tests, build and smoke test all passed.` The test build left the repo unchanged.
- Browser: Playwright bundled headless Chromium, temporary profile, fake pointer lock (accepts options), audio muted.
- Evidence: `checks/agentic-course-project/007a-0-spirit-warrior/.ev/` (screen, refuse, ctrl, rerun, rerun2). Old checks: `checks/agentic-course-project/old-checks/out/20261207-192012-p4610/`.

## How run 1 closes
| Run 1 item | Closed by |
|---|---|
| C4, C5-real-esc, D4 (INCOMPLETE) | User ruling 1 / spec ruling 14: "Pass (checked by hand in Chrome)." |
| 13 old checks with no result | User ruling 2: script outdated. Script step updated; all 13 PASS below. |
| Note 1 (Ctrl+A selected page text) | User ruling 3 / spec ruling 13; fixed in a380927; R13 checks PASS below. |
| All other run 1 checks | PASS in run 1 on e379fa4, not re-run (short re-check). |

## Re-run checks
| Check | Result | Evidence | What the user would experience if failed |
|---|---|---|---|
| R13-captured (ruling 13) | PASS | captured, Ctrl+A selected 0 chars; Ctrl+A/S/D/P/F/U/W keydowns all blocked; .ev/ctrl/R13-captured.png | |
| R13-free (ruling 13) | PASS | mouse free: Ctrl+A selected 248 chars, Ctrl+A/S not blocked (browser keeps shortcuts); Esc still frees | |
| D3 Ctrl+W | PASS | page open, same load, 119 frames, HP 22→22, moved 0 m while held | |
| D5 other Ctrl shortcuts | PASS | page open, same load, 103 frames | |
| D5-move (W9) | PASS | Ctrl+A, Ctrl+S, Ctrl+D moved 0 m | |
| E1, E2, E3, E5, E6 | PASS | captured, panel lines per spec, moved 4-12 m, jumped 2.4 m, no errors | |
| E4 no Keyboard Lock API | PASS (flaky once) | 1st run, with 3 scripts at once: moved 0 m (jump 2.41 m worked). Re-run twice, the 2nd alone: moved 8.59 m and 10.98 m, no errors | Once under load the Character did not move on W with this API missing; not reproduced |
| F1 impatient clicks | PASS | fullscreen, lock on, W moved 4.92 m, no errors | |
| Also seen (screen part) | PASS | C1-C3, C5-C8, D1, D6 as in run 1; D2 104 keys, missing only browser/media keys (W11) | |

## Old checks (frozen script, Test Character)
- Script change, per user ruling 2 ("script outdated (leave fullscreen before the resize)"): in checks-001..004 the "impatient" step now leaves fullscreen and waits 300 ms before its resize. Nothing else changed; logged in `old-checks/README.md`.
- Run on b8609de, groups 001-004, port 4610, 16 min 49 s: **PASS 106, FAIL 0, SETUP 0, REPLACED 13, INFO 1**.
- The 13: 001-30, 001-31, 001-32, 002-26, 002-30, 002-31, 002-32, 002-33, 002-34, 003-37, 004-33a, 004-44, 004-45: all PASS.
- Group 005 not run (it ran clean in run 1, no SETUP).

Cleanup: no chrome-headless-shell or check script left running.
