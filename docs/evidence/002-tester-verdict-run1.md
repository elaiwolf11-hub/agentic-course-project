# Verify run 1: 002-superhuman-jump (commit 88b7375, spec v2), 2026-12-02

**Verdict: FAIL**

One failure: the Character can stick to the side of a box, below its top, and stand there in mid-air. Everything else that was tested passed, including the new 0.1 s grace window.

Environment: Playwright's bundled headless Chromium, temporary profile, pointer lock faked. `init.ps1` passed (47/47 tests). Heights are F3 body lengths (1 = 1.8 m). Images are in `002-superhuman-jump-1/`.

| Check | Result | Evidence | What the user would experience |
|---|---|---|---|
| Landing at a box edge does not stick (11, 16, 17) | **FAIL** | side-of-box.png: "on ground: yes", feet 1.52, the box top is about 1.67; the Character is outside the box's side face. Still there 2.5 s after releasing all keys | Stand against the box in front of the start, hold forward, jump, and press jump again late, just above the ground: the Character hangs on the side of the box, about 0.3 m below the top. |
| Same state gives the jumps back | **FAIL** | jumping from there peaked at 2.85 and ended hanging at 1.49 again | The side of the box works like a ledge you can stand on and jump from (ledge grabs are out of scope). |
| Jump height standing, running, against box and edge (1-3) | PASS | 1.34 (2.41 m) | |
| Double jump: at top, rising, falling (4-6) | PASS | peak 2.62-2.67; kick of 1.25-1.40 from the press height | |
| Third press, holding Space, quick presses, 5 landing cycles (7-10, 29) | PASS | no extra jump | |
| Double jump onto a box and stand (11 main case) | PASS | stands at 1.67 for 3 s (on-top.png) | |
| Single jump does not get on a box (12) | PASS | peak 1.34 | |
| On top: jumps work (13); walk off: one air jump (14, 15) | PASS | 4 directions off one box | |
| Grace window (28; late press 14) | PASS | presses 1, 30, 64 ms after leaving gave a full jump plus a double jump; 153, 255, 410 ms gave one jump only. One box, one direction; the 80 ms trial did not run | |
| Dash with jumps (18, 19) | PASS | dash keeps the double jump and gives no new one | |
| Stage edges and corners with jump, double jump, dash (20) | PASS | stays within 27.55 | |
| Impatient user (26) | PASS | no errors, jumps normally after | |
| Logic tests by name (23), README (24) | PASS | height, one air jump, refresh, grace case; README describes the double jump | |
| No jumps-left display (25) | PASS | none on screen | |
| 001 regression: movement, dash, panel, frame rate (27) | PASS | 60.1 fps headless; jump height against all boxes and walls equals open space (1.34) | |
| Escape over the Stage wall from a box top (21), highest route (22) | NOT TESTED | | |

001 camera code did not change in this commit, so its views were not judged again.
