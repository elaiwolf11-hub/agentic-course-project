# Blind tester verdict · 001-stage-movement · verify run 2

Copied unchanged from the tester's report on 2026-12-02 (original title: Verify run 2: 001-stage-movement (commit 9f67410), Playwright, real held keys and pointer lock). Screenshots stay in the tester's folder. The tester is a separate agent that never saw the build conversation.

**Verdict: FAIL**

Tools: Playwright 1.x headless Chromium (software GL, so on-screen fps ~30 here; fps was measured in real desktop Chrome in run 1: 165 fps average, readout agrees). Evidence images in `reports/agentic-course-project/001-stage-movement-2/`.

## Confirmed failure
| Check | Result | What the user would experience |
|---|---|---|
| 21 / spec criterion 4, 10: hold S (move back) for several seconds | **FAIL** (reproduced 4 times: plain S, S+jump spam, S+dash spam, and a 14 s plain hold) | After about 4.7 s of holding S (3 s with dash spam), the Character and the whole ground disappear: the screen shows only the grey background. Releasing S does not bring them back. The Character has left the Stage through the back edge. Holding W, A or D for 14 s did not do this (W and A/D were blocked or stayed on the ground). |

## Results of the other checks
| Check | Result | Evidence |
|---|---|---|
| 1 load, canvas, no console errors | PASS | no errors across all runs |
| 2, 3 stage and follow camera | PASS | base.png |
| 4 W moves, release stops | PASS | scene changes while held, static right after release (8 samples identical) |
| 7 mouse turns camera (pointer lock) | PASS | view changed strongly after mouse move |
| 5, 6, 8, 9, 11 (A/S/D mapping, ramp 0.15 s, diagonal, opposite keys, equal speed) | NOT VERIFIED | needs position data; unit test names only |
| forward follows turned camera (W then back) | INCONCLUSIVE | return-to-start diff 6.9 vs 6 threshold, no control run |
| 10 speed 5.4 to 6.6 body lengths/s | NOT VERIFIED | no black-box position readout |
| 12 jump lifts and lands | PASS | horizon row 323 -> ~230 -> back to 323 |
| 13 no mid-air second jump | PASS (weak) | apex 230 with and without a mid-air press; one trial 223 (7 px, within sampling noise) |
| 16 to 20 dash speed, 2 charges, refill | NOT VERIFIED | scene-shift metric too noisy (boxes leave the view) |
| 21 W, A, D edges 14 s | PASS | capsule on ground in view throughout |
| 22 to 26 obstacle corners, dash/jump into thin parts | NOT VERIFIED | |
| 27 unit tests | PASS | 23 tests, run 1 |
| 28, 29 fps | PASS | run 1, real Chrome: 165 fps, readout 165 |
| 30 mash keys and resize | PASS | nothing moving after, no errors |
| 32 focus loss while W held | PASS | scene static after the page lost and regained focus |
| 31 mouse before click | NOT VERIFIED | |
