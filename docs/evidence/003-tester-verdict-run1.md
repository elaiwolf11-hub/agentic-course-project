# Verify run 1: 003-test-course (branch feat/003-test-course, commit 0e36b20, spec v2), 2026-12-02

**Verdict: FAIL.** Only check 36 fails (the plates are explained nowhere). All 12 spec acceptance criteria were met. Check 36 is a tester check, not a spec criterion. A few items were not tested (listed below).

**What the user would experience:** three coloured pads with no explanation on screen or in the README. The red one erases the saved best time, so a player can wipe their record without knowing why.

## Spec readings (v2)
- Run time is a description. No check passes or fails on a time.
- Shortcuts are intended. None was searched for thoroughly or counted against the product.
- Criterion 9 can be read two ways: (a) per gap, from its take-off platform to its landing platform; (b) any approach, so a single jump from another higher platform onto the far platform would also count as crossing. **I used (a)**, since v2 says the criterion is about each gap itself. (b) was not tested.
- "Steps onto a plate": a jump landing at z 11.66, just outside the start pad (edge about 11.67), did not start the timer; one landing at 11.76 did. So a body only overlapping the edge may not trigger. I treated this as acceptable.

## Environment
- First `init.ps1` attempt, in the original checkout, failed: `npm ci` EPERM on a rolldown file held by a running `npm run dev` (not started by me). Not counted against the product. A second attempt later in the run failed the same way (init-original.log): both vite processes (PIDs 33392 dev, 32228 preview) still hold the file. **These two attempts removed most of `node_modules` in the original checkout (8 entries left; vite is missing). To repair: stop both processes, then run `npm ci` there.** Tracked files are unchanged.
- Verdict comes from a clean clone of the same commit: `npm ci`, `npm test` (90/90, 11 files), `npm run build` all passed (log in the run folder). The script's smoke test was not run (port 4173 held by another preview server); the built page was served on 4174 and loaded.
- Playwright bundled headless Chromium, muted, temporary context, pointer lock faked and confirmed before clicking.
- Positions are F3 body lengths. To aim the tests I read the platform and plate data list (the file check 34 names). That file also holds the plate-detection code, which I saw. Plate positions and the 6 m spacing come from that list, not from measured spans. Test names were also read (check 33). Verdicts rest on behaviour.

| Check | Result | Evidence |
|---|---|---|
| 1 course, 10 platforms, 3 plates (AC1) | PASS | one corner; stood on 10 platforms; green, red and yellow pads (course-views.png) |
| 2 HUD | PASS | timer top centre, best below, 2 decimals, no overlap with fps or F3 |
| 3, 4 inside Stage, clear of start and boxes (AC10) | PASS | nearest course part far from the start; no overlap seen in screenshots; layout tests pass. Gaps to boxes not walked |
| 5 idle timer | PASS | stays 0.00 |
| 6 start plate (AC3) | PASS | 0.03 at first reaction, counts while standing on it |
| 7, 8 rate and format (AC4) | PASS | 10.35 s vs 10.35 s; CPU 4x: ratio 1.0001; no bad format. Hidden tab NOT TESTED (headless page stayed "visible") |
| 9 restart on re-step | PASS | 3 of 3 |
| 10 fast crossings | PASS | run and dash start it; landing from a jump onto the plate starts it; a jump that flies over it does not |
| 11, 12 finish (AC5) | PASS | time frozen over 5 s, within 0.05 s of page clock; re-stepping changes nothing |
| 13 finish without start (AC6) | PASS | timer 0.00, best empty |
| 14 fall after finish | PASS | time unchanged |
| 15, 16 fall and restart (AC7) | PASS | kept counting, no teleport; restart 0.05 |
| 17-19 best time (AC8) | PASS | 28.03, then 25.53 replaced it, 26.62 did not; same after reload; unfinished run leaves it |
| 20-22 Reset Record (AC11) | PASS | shows `--` at once, also after reload; running timer unaffected (ratio 0.999); no effect with no best |
| 23 accidental reset | PASS | plates about 6 m apart; 8 walks off the start plate left the best |
| 24, 25 bad or blocked storage | PASS | best `--`, timer works, no errors |
| 26 full run (AC2) | PASS | full course (not a shortcut), 3 of 3 replays: 25.03, 25.37, 24.40 s; path 61.6 body lengths |
| 27 double-jump gap (AC9) | PASS | 6 single-jump variants (early, edge, late, both angles) all fell short; double jump landed 3 of 3 |
| 28 dash gap (AC9) | PASS | 5 jump + double jump variants all fell short; the angle-left variant was not run (did not reach take-off); with dash it crossed in every complete route run. The runner's own "full" tries used a wrong hold time and are discarded |
| 29 edge jumps | PASS | long gaps need a take-off near the edge |
| 30 invisible walls | PASS (partial) | 4 open-air jump + double jump + dash probes went 10.8-11.1 body lengths, none blocked. Skips NOT searched |
| 31 stable standing | PASS | no movement on platforms or plates |
| 32 camera | PASS | no clipping into platforms seen. Against a wall or tall platform only the top of the Character shows at the bottom of the screen (v-corner, v-wall) |
| 33 logic tests (AC12) | PASS | names cover every rule and a scripted full run |
| 34 data list (AC8 of Behaviour) | PASS | one list of platform numbers in the course file |
| 35 regression (AC10) | PASS | 001 movement, dash, panel, blur; 002 heights and mouse lock; box top landing; 60 fps; no unexpected errors. The 001 script's "cam 270" line read 180: my script's fault, a separate run turned to 270 correctly |
| 36 README and scope | **FAIL** | README mentions the Test Course (still "in progress") but never says what the three plates do. Out-of-scope part is fine: no audio objects or play calls |
| 37, 38 impatient user | PASS | 10 s of key mashing, blur, resize: no errors; reload mid-run gives stopped 0.00, old best kept |

## Not tested
Real mouse, hidden tab, Chrome on Windows (headless only), skips or shortcuts, criterion 9 reading (b).

## Flaky
One headless tab crash ("Target crashed") during a long box-top search with many reloads. Two later runs did not crash. Seen once before in 001 run 3.
