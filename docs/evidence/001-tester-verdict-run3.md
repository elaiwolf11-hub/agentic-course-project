# Tester verdict, verify run 3 (copied evidence)

Copied from the blind tester's report for 001-stage-movement, run 3. Verdict: FAIL.


**Verdict: FAIL**

Main failure: with a wall or obstacle behind the Character, the camera moves so close that the Character leaves the view (spec item 3, criterion 12). Two smaller failures: dash refill timing (18) and no test covering the in-view part of the camera rule (43).

Environment: Playwright headless Chromium (GPU through d3d11), own browser instance, input sent to the page only. Part of the evidence comes from an earlier, interrupted run 3 session on the same day and commit. Images are in `001-stage-movement-3/`.

| Check | Result | Evidence | What the user would experience |
|---|---|---|---|
| Camera when backing into each of the 4 edges (12, 41) | **FAIL** | back-box-0/90/270.png, back-minus-z.png. Red area is rows 638-719 of 720, against a full body at 381-513 in open space (box-open.png) | Only the top of the head shows at the bottom edge, partly under the controls hint. The body and feet are off screen. |
| Camera with an obstacle behind the Character (12, 42) | **FAIL** | obstacle-behind.png, same framing | Same as above. |
| Camera stays inside the Stage and outside the obstacle | PASS | Ground and walls stayed visible in the images and samples | |
| README run command, load, console | PASS | canvas present, no errors | |
| Movement, directions, camera-relative, diagonal, opposite keys (2-9) | PASS | panel positions; diagonal 6.0-6.4; opposite keys 0 | |
| Ramp up and stop | PASS | up 0.10-0.16 s, stop 0.03-0.17 s | |
| Speed (10, 11, 36) | PASS | 5.94 / 6.12 / 6.03 over 2.5 s; panel 6.00 | |
| Jump, no double jump, mash, hold, running (12-15) | PASS | one takeoff each, apex 0.85, lands | |
| Dash: burst, 2 charges, third ignored, standing, mid-air (16, 17, 19, 20) | PASS | peak 18, 0.18 s; charges 2-1-0 | |
| Each charge refills on its own timer, about 2 s (18) | **FAIL** (see note 1) | two dashes 1 s apart came back at about 2 s and 4 s after the first | After two quick dashes, the second charge takes about 3 s to return. |
| Edges and corners, with jump and dash (21, 23, 25) | PASS | position stops at +/-27.55. The run 2 escape did not recur | |
| Obstacles: push, jump, dash (22, 24, 26) | PASS (sample only) | contacts found by heading sweep; never ended inside. Jumps peaked at 0.85-0.88, always landed on the ground, never got on top of an obstacle. Not every face of every obstacle was tried | |
| Logic tests without a browser (27, 40) | PASS | 33/33; names cover movement rules and panel matching the simulation | |
| Automated test of the camera rule (43, criterion 12) | **FAIL** | test names cover camera position only, none covers the Character staying in view | The failure above passes the project's tests. |
| `init.ps1` start | PASS on rerun (see note 2) | "init.ps1 OK: install, tests, build and smoke test all passed." | |
| Frame rate (28, 29) | PASS (headless) | 59.9 average over 10 s; readout 58-60. Not measured in desktop Chrome this run | |
| Mash keys and resize, mouse before click (30, 31) | PASS | no drift, no errors, resized.png | |
| Focus loss while W held (32) | PASS (simulated) | a synthetic blur event, not a real window switch | |
| Debug panel (33-39) | PASS | hidden at start, F3 toggles, 17-20 updates/s, values consistent | |

## Notes (not counted in the verdict)
1. Dash charges refill one after another: two dashes 1 s apart came back at about 2 s and 4 s. The spec's "each refills after about 2 seconds" can be read either way. The user should decide.
2. The first `init.ps1` run failed: `npm ci` EPERM, because two node processes held a file in `node_modules`. It left `node_modules` incomplete; the tester restored it with `npm install --no-save`. Those processes later exited on their own (never identified), and the rerun passed.
3. The headless page crashed once ("Target crashed") during a long edge-and-dash session. The same case completed in an earlier pass. Flaky; cause unknown.

Test output:

```
 Test Files  5 passed (5)
      Tests  33 passed (33)
```
