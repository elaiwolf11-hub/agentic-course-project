# Tester verdict, verify run 6 (copied evidence)

Copied from the blind tester's report for 001-stage-movement, run 6. Verdict: FAIL.


**Verdict: FAIL**

Main failure: standing against a box with the camera turned so the box is behind, the box still hides the lower part of the Character. Only the top shows (spec item 3, criterion 12). This is much better than run 5 (about a sliver, or nothing), but it happens at all 5 boxes tried.

Environment: Playwright's bundled headless Chromium, temporary profile. Pointer lock was faked, so real mouse capture and the feel of mouse look were not tested. `init.ps1` passed (install, 38/38 tests, build, smoke test). Images are in `001-stage-movement-6/`.

| Check | Result | Evidence | What the user would experience |
|---|---|---|---|
| Whole Character visible with an obstacle right behind (12, 42) | **FAIL** | obstacle-behind.png, zoom.png (enlarged), spot-36-worst.png, spot-228-worst.png; same at the other 2 boxes | A box edge cuts straight across the Character. Its lower body and feet are not visible. |
| Same spots while jumping | **FAIL** | red pixel count while jumping stayed at the same cut-off level at all 5 boxes | Jumping does not bring the whole body into view in the sampled frames. |
| Project tests for the Character in view with an obstacle (43) | **FAIL** | tests named for the whole Character in view behind an obstacle, while turning and while jumping, all pass | The failure above passes the project's tests. |
| Camera at 4 edges and corners: Character in view, also jumping (41) | PASS (see note 1) | whole body on screen in every sample; edge+z.png | |
| Camera outside obstacles | PASS | views look over the boxes, never from inside | |
| Open-space view (3) | PASS | open.png, same framing as run 5 | |
| Dash refill, each charge on its own (18) | PASS | gaps of 0.3, 1.0 and 1.8 s: each charge back about 2.0 s after use | |
| Dash burst, charges, standing, mid-air (16, 17, 19, 20, 38) | PASS | peak 18; charges 2-1-0 | |
| Run command, load, console (1) | PASS | no errors | |
| Directions, camera-relative, diagonal, opposite keys, ramp (4-9) | PASS | ramp 0.09-0.17 s, stop 0.13-0.19 s | |
| Speed (10, 11, 36) | PASS | panel 6.00; short timed samples 5.67-6.44 | |
| Jump, no double jump, mash, hold, running (12-15, 37) | PASS | one takeoff each, height 0.85 | |
| Frame rate (28, 29) | PASS (headless) | 60.0 average over 10 s, readout 60. Not measured in desktop Chrome | |
| Mash keys, resize, input before click (30, 31) | PASS | no drift, no errors | |
| Focus loss while W held (32) | PASS (simulated) | synthetic blur only | |
| Debug panel (33-35) | PASS | hidden at start, F3 toggles, 18-20 updates/s | |
| Logic tests without a browser (27, 40) | PASS | 38/38 | |
| Edges and obstacles stop the Character, with jump and dash (21-26, 39) | NOT RERUN | last passed in run 5; the requester says only the camera changed since | |

## Notes for the user (not counted in the verdict)
1. Backed into an edge the camera still looks straight down: no horizon, and sky past the top of the wall (edge+z.png). Please judge this by playing.
