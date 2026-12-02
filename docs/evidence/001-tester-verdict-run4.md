# Tester verdict, verify run 4 (copied evidence)

Copied from the blind tester's report for 001-stage-movement, run 4. Verdict: FAIL.


**Verdict: FAIL**

Main failure: with a wall or obstacle behind the Character, only the top of its head stays on screen (spec item 3, criterion 12). Also: dash refill timing (check 18) and no project test for the "in view" part of the camera rule (check 43).

Environment: Playwright's bundled headless Chromium, GPU through d3d11 (RTX 4070 Ti), temporary profile. **Pointer lock was faked** so the user's mouse is never captured; the real lock and the feel of mouse look were not tested. The product code is the same as 3dac4e1 (only `docs/log.md` changed), so the build and unit tests made on 3dac4e1 earlier today were used. Images are in `001-stage-movement-4/`.

| Check | Result | Evidence | What the user would experience |
|---|---|---|---|
| Camera when backing into each of the 4 edges (12, 41: in view) | **FAIL** | frame-back-0.png, frame-back-270.png, frame-back-minus-z.png, frame-plus-x.png: only the top of the head, from about row 638 of 720; in open space the whole body is at rows 381-511 (frame-open.png) | Only the top of the head shows at the bottom edge, partly under the controls hint. |
| Camera with an obstacle behind (12, 42) | **FAIL** | frame-back-90.png, frame-back-180.png: same framing | Same. |
| Each dash charge refills about 2 s after use (18) | **FAIL** (see note 1) | dashes 1 s apart came back about 2 s and 4 s after the first | The second charge takes about 3 s to return. |
| Project test for the camera keeping the Character in view (43) | **FAIL** | 33 test names: camera tests cover position only | The failure above passes the project's tests. |
| Camera stays inside the Stage and outside obstacles | PASS | ground and walls visible in all samples |  |
| Run command, load, no console errors (1) | PASS | `npm run dev` and preview loaded, canvas, no errors |  |
| Stage, follow camera (2, 3) | PASS | open-space screenshots |  |
| Directions, camera-relative at 90/180/270, diagonal, opposite keys (4, 5, 7-9) | PASS | opposite keys 0 movement; camera turns moved the Character the matching way |  |
| Ramp up and stop (6) | PASS | up 0.12-0.17 s, stop 0.10-0.17 s |  |
| Speed (10, 11, 36) | PASS | 6.01 / 6.01 / 6.08 over 2.5 s; panel 6.00 |  |
| Jump: lands, no double jump, mash, hold, running (12-15) | PASS | one takeoff each, height 0.85 |  |
| Dash: burst, 2 charges, third ignored, standing, mid-air, refill (16, 17, 19, 20, 38) | PASS | peak 18 for about 0.19 s; charges 2-1-0; dash works again after refill |  |
| Edges and corners with jump and dash (21, 23, 25, 39) | PASS | position stops at +/-27.55 |  |
| Obstacles: push, dash, jump (22, 24, 26) | PASS (sample) | 6 contact points; never ended inside; no jump got on top. Not every face tried |  |
| Logic tests without a browser (27, 40) | PASS | 33/33, typecheck and build clean |  |
| Frame-rate readout and fps (28, 29) | PASS (headless) | 60.0 average over 10 s, readout 60. Not measured in desktop Chrome |  |
| Mash keys and resize, input before click (30, 31) | PASS | no drift, no errors |  |
| Focus loss while W held (32) | PASS (simulated) | synthetic blur event only |  |
| Debug panel (33-35, 37) | PASS | hidden at start, F3 toggles, 18-20 updates/s, page text |  |

Carried over, not rerun: `init.ps1` passed on its second attempt in run 3 on the same product code (run 3 note 2). Not run: the spec test file `movement.spec.ts` (its load and fps checks are covered above).

## Notes
1. Charges refill one after another. "each refills after about 2 seconds" can be read either way; the user should decide.
2. Run 3 saw one renderer crash in a long session. It did not recur here.

```
 Test Files  5 passed (5)
      Tests  33 passed (33)
```
