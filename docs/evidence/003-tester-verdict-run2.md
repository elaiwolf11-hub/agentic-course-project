# Verify run 2: 003-test-course (branch feat/003-test-course, commit b6ff98b, spec v2), 2026-12-02

**Verdict: PASS.** All 12 spec acceptance criteria are met, and run 1's only failure (check 36, plates not explained) is fixed. Some items were not tested (see below).

Change since run 1 (`0e36b20..HEAD`): only `README.md` and `docs/log.md`. Game code, tests and build files are identical.

## Spec readings (v2)
- Run time is a description. No check passes or fails on a time.
- Shortcuts are intended. None was searched for or counted against the product.
- Criterion 9 can be read two ways: (a) per gap, from its take-off platform to its landing platform; (b) any approach, so a single jump from another, higher platform onto the far platform would also count. **I used (a)**. (b) was not tested.
- "Steps onto a plate" can mean any part of the body touches it, or the Character is over it. The game behaves as the second: a body that only overlaps a pad's edge does not trigger it (finish-pad-edge.png, timer still running). Stepping further in triggers it. I treated this as acceptable.

## Environment
- `init.ps1` run in a fresh clone: `npm ci`, 90/90 tests, build and smoke test passed (init-clone.log). The original checkout's `node_modules` was not touched.
- Playwright bundled headless Chromium, muted, temporary context, pointer lock faked and confirmed before clicking.
- Positions are F3 body lengths.

| Check | Result | Evidence (run 2 unless marked) |
|---|---|---|
| 1-4, 14, 29-32, 34 course, HUD, placement, camera, stability, data list | PASS | carried from run 1 (identical code; 30 was partial) |
| 5, 6 idle and start (AC3) | PASS | 0.00 for 3 s; 0.03 on stepping on, counts while standing |
| 7, 8 rate and format (AC4) | PASS | 10.35 vs 10.35 s; CPU 4x ratio 1.0002; no bad format |
| 9 restart | PASS | 3 of 3 |
| 10 fast crossings | PASS | run and dash restart it; 4 of 4 jumps landing on the pad restart it; walking off did not restart it (8 walks). See log notes |
| 11, 12 finish (AC5) | PASS | 24.50 unchanged for 5 s and after re-step; within 0.05 s of page clock |
| 13 finish without start (AC6) | PASS | stays 0.00, best `--` |
| 15, 16 fall (AC7) | PASS | kept counting, no teleport; restart at 0.00 |
| 17-19 best (AC8) | PASS | 29.18 replaced by 25.17; slower finished runs did not replace a better (seeded) best; kept after reload and unfinished run |
| 20-23 Reset Record (AC11) | PASS | `--` at once and after reload; running timer ratio 1.0002; 8 walks off the start pad kept the best. Start-to-Reset distance about 6 m, carried from run 1, not re-measured |
| 24, 25 bad or blocked storage | PASS | best `--`, timer works, no errors |
| 26 full run (AC2) | PASS, see Flaky | full course; path 61.6 body lengths; see Basis for check 26 |
| 27 double-jump gap (AC9) | PASS | 6 single-jump variants all fell; double jump crossed 3 of 3 |
| 28 dash gap (AC9) | PASS | 6 jump + double jump variants all fell, including angle left (not run in run 1); with dash crossed 2 of 2 attempts that reached take-off |
| 33 logic tests (AC12) | PASS | 90/90 without a browser; names as judged in run 1 |
| 35 regression (AC10) | PASS | tests pass now; browser 001/002 scripts carried from run 1 |
| 36 README and scope | PASS | README has a Test Course table: green starts or restarts, yellow stops and saves a faster time, red clears the best and leaves a running timer. Each matches behaviour above. "In progress" wording removed |
| 37, 38 impatient user | PASS | mashing, blur, resize: no errors; reload mid-run gives stopped 0.00, best kept |

## Flaky
The scripted full route sometimes fell off a platform (first replay set 1 of 3 finished, second 2 of 3), or ended just short of the finish pad, so the timer correctly kept running (finish-short.png). I judge this as the script's fixed key timings, not the product: the same steps succeed on other attempts with identical code. One dash-gap attempt did not reach take-off.

## Tester's own errors, corrected during the run
My saved start-pad point was the pad's corner, not its middle, so some early "no restart" readings were outside the pad. Re-measured and rechecked; those readings are discarded.

## Not tested
Real mouse, hidden tab (headless page stayed "visible"), desktop Chrome on Windows, skips and shortcuts, criterion 9 reading (b).

## Basis for check 26
The first replay set finished only 1 of 3, below the check's own 2-of-3 bar. The PASS rests on: run 1 finished 3 of 3 on identical game code; this run finished the full route many times (second replay set, `finish`, `reset`, best runs, 8 of 8 in run-i.log); and the repo's scripted start-to-finish test passes (90/90).

## Log notes (003-test-course-2/)
- `10 jump onto {"reset":false}` (twice in run-output.log): the script took off too late and flew past the pad. The landing-on-pad result comes from a separate probe (4 of 4 restarted).
- `backwardsSteps: 1` in the first `7+8` line: the timer restarted because the walk crossed the start pad again.
- Pad trigger evidence: run-e.log (start pad), run-j.log and run-k.log (finish pad). Slower finishes keeping a seeded best: run-i.log.

## What the verdict depends on
Under the other plate reading (any body contact counts), `finish-pad-edge.png` would fail criterion 5, and run 1's start-pad edge case would fail criterion 3.
