# Tester verdict, verify run 5 (copied evidence)

Copied from the blind tester's report for 001-stage-movement, run 5. Verdict: FAIL.


**Verdict: FAIL**

Main failure: with an obstacle right behind the Character, the obstacle hides it. At most a sliver of the head shows, and during some jumps nothing at all (spec item 3, criterion 12). The four edges are fixed, and dash refill now matches v6.

Environment: Playwright's bundled headless Chromium, GPU through d3d11, temporary profile. Pointer lock was faked, so real mouse capture and the feel of mouse look were not tested. `init.ps1` passed (install, 36/36 tests, build, smoke test). Images are in `001-stage-movement-5/`.

| Check | Result | Evidence | What the user would experience |
|---|---|---|---|
| Camera with an obstacle right behind, standing (12, 42) | **FAIL** | obstacle-behind.png: Character covers rows 351-360 only (open.png: 381-513) | Walk up to the box in front of the start and turn around: the box fills the lower half of the screen and the Character is gone behind it. |
| Same spot, jumping | **FAIL** | obstacle-jump-worst.png: 0 Character pixels | The Character disappears. |
| Same spot, turning the camera | **FAIL** | obstacle-orbit-worst.png | Only a small edge of the Character shows past the box. |
| Project test for "Character in view" (43) | **FAIL** | a test named for the whole Character in view with an obstacle right behind passes, while the running game hides it | The failure above passes the project's tests. |
| Camera at 4 edges and corners: Character in view, also while jumping (41) | PASS (see note 1) | whole body on screen in every sample; edge+z.png | |
| Camera outside obstacles | PASS | views look over the box, never from inside it | |
| Dash refill, each charge on its own (18, criterion 9) | PASS | dashes 1 s apart: back 2.0 s after each; gaps of 0.3 s and 1.8 s also 2.0 s each | |
| Dash burst, 2 charges, third ignored, standing, mid-air (16, 17, 19, 20, 38) | PASS | peak 18 for 0.19 s; charges 2-1-0 | |
| Run command, load, stage, follow camera (1-3) | PASS | no console errors | |
| Directions, camera-relative, diagonal, opposite keys, ramp (4-9) | PASS | ramp 0.10-0.15 s, stop 0.16-0.19 s | |
| Speed (10, 11, 36) | PASS | 5.98 / 5.98 / 6.00; panel 6.00 | |
| Jump, no double jump, mash, hold, running (12-15, 37) | PASS | one takeoff each, height 0.85 | |
| Edges and corners with jump and dash (21, 23, 25, 39) | PASS | position stops at +/-27.55 | |
| Obstacles: push, dash, jump (22, 24, 26) | PASS (sample, partial) | 3 of 5 contact points completed; the other 2 were cut off by the time limit and not rerun | |
| Logic tests without a browser (27, 40) | PASS | 36/36 | |
| Frame rate (28, 29) | PASS (headless) | 60.0 average over 10 s, readout 60. Not measured in desktop Chrome | |
| Mash keys, resize, input before click (30, 31) | PASS | no drift, no errors | |
| Focus loss while W held (32) | PASS (simulated) | synthetic blur only | |
| Debug panel (33-35) | PASS | hidden at start, F3 toggles, 18-20 updates/s | |

## Notes for the user (not counted in the verdict)
1. Backed into an edge, the camera now looks straight down: the Character is a red disc, the horizon is gone, and sky shows past the top of the wall (edge+z.png). It is in view, but check by playing whether this is still "behind and above" and "never leaves the Stage" the way you meant it.
