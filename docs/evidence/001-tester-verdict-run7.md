# Tester verdict, verify run 7 (copied evidence)

Copied from the blind tester's report for 001-stage-movement, run 7. Verdict: PASS.


**Verdict: PASS** (45 checks)

Environment and limits: Playwright's bundled headless Chromium on the GPU, temporary profile. Pointer lock was faked, so real mouse capture and the feel of mouse look rest on the user's own playtest. Frame rate was measured headless, not in desktop Chrome. Focus loss was simulated with a synthetic blur. `init.ps1` passed (install, 38/38 tests, build, smoke test). Spec test file: 2/2 passed. Images are in `001-stage-movement-7/`.

Under spec v7 item 3, a box hiding the Character, or the Character being out of view when the camera is pulled in close, is accepted. That is what failed run 6.

| Check | Result | Evidence |
|---|---|---|
| Run command, load, console, stage, follow camera (1-3) | PASS | `npm run dev` loads, canvas, no errors; open.png |
| Directions, camera-relative, diagonal, opposite keys, ramp (4-9) | PASS | ramp 0.10-0.16 s, stop 0.11-0.17 s; opposite keys 0 |
| Speed (10, 11, 36) | PASS | timed 2.5 s runs: 6.03 / 5.99 / 5.92; panel 6.00 |
| Jump, no double jump, mash, hold, running (12-15, 37) | PASS | one takeoff each, height 0.85 |
| Dash, 2 charges, third ignored, standing, mid-air (16, 17, 19, 20) | PASS | peak 18 for 0.19 s |
| Per-charge refill, dash after refill (18, 38) | PASS | dashes 1 s apart: charges back at 2.0 and 3.0 s; a dash after refill moved 4.3 |
| Edges, corners, obstacles with push, jump, dash (21-26, 39) | PASS | stops at +/-27.55; 5 contact points, never ended inside or on top |
| Logic tests, panel matches simulation (27, 40) | PASS | 38/38 |
| Frame rate (28, 29) | PASS (headless) | 60.1 average over 10 s; readout 60 |
| Impatient user (30-32) | PASS | no drift or errors after mashing, resize, blur |
| Debug panel (33-35) | PASS | hidden at start, F3 toggles, 17-20 updates/s |
| Camera at edges and corners: inside, only moves closer, angle kept, also jumping (41) | PASS | edges.png; the straight-down view of runs 5 and 6 is gone |
| Camera around 5 boxes: never inside, never climbs (42) | PASS | orbit-box*.png, 12 directions each |
| Project tests for the camera rule (43) | PASS | tests named for keeping the player's angle at edges, near obstacles, while jumping |
| Jump height against obstacles and edges (44, criterion 14) | PASS | 0.85-0.86 everywhere (open 0.85-0.86), also after a dash and while approaching; cam7.log. A project test is named for it |
| Look up/down next to a wall (45) | PASS | tilt.png: same angles as in open space |

## Notes
1. Head-on jumps were tried at the start box, three edges and three approach timings. At the other 4 boxes the Character slid along the face while jumping (glancing contact).
2. At the steepest look-down angle, chosen by the player with the mouse, the camera looks from above, as it does in open space.
