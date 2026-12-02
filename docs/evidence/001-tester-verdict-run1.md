# Blind tester verdict · 001-stage-movement · verify run 1

Branch `feat/001-stage-movement`, commit 9f67410. Copied from the tester's report on 2026-12-02, with only the tester's local folder names removed. The tester is a separate agent that never saw the build conversation.

**Verdict: FAIL** (not proven). Core behaviour looks right and fps passes, but speed, jump, dash, mouse-camera and edge/obstacle checks could not be measured black-box in this run. A wrong PASS costs more than a wrong FAIL.

Setup notes: `init.ps1` failed in the original repo at `npm ci` (EPERM: a running process locks `node_modules\@rolldown\...node`; that `node_modules` is now partly emptied, `.bin\vitest.cmd` missing, so the user should re-run `npm install` there once the lock is gone). I ran everything from a copy at a private working copy (npm ci, test, build all OK) on port 5199, in real desktop Chrome, keys sent as synthetic KeyboardEvents (no real held keys, no pointer lock).

| Check | Result | Evidence |
|---|---|---|
| 1 loads, canvas, no console errors | PASS | canvas visible; no console errors/warnings in Chrome |
| 2 stage look (ground, obstacles, edges, one character) | PASS | screenshots: green ground, 3 boxes, capsule |
| 3 third-person follow camera | PASS (visual) | camera behind/above, followed on move |
| 4 W moves away, release stops | PARTIAL | moved forward until blocked by a box; stop timing not measured |
| 5 A/S/D relative | PARTIAL | D then W moved off to the side; not measured |
| 6 ramp 0.15 s | NOT VERIFIED | needs frame timing; unit test names only |
| 7 mouse turns camera | NOT VERIFIED | pointer lock cannot be driven with synthetic events |
| 8, 9 diagonal, opposite keys | NOT VERIFIED | |
| 10, 11 speed 5.4 to 6.6 body lengths/s | NOT VERIFIED | no black-box way to read position; unit test says 6 |
| 12-15 jump, no double jump | NOT VERIFIED | screenshot latency too high to catch the airborne frame |
| 16-20 dash, charges, refill | NOT VERIFIED | same |
| 21-26 edges/obstacles | PARTIAL | held W into a box and walked to an edge area; character stayed on ground in view; no 5 s per-edge/corner/diagonal/dash tunnelling runs |
| 27 unit tests | PASS | 23 tests, 3 files pass, no browser; names cover speed-up, slow-down, camera-relative direction, edge limits, obstacles, jump, dash |
| 28 fps readout visible | PASS | "165 FPS" top-left |
| 29 fps >= 57 over 10 s movement | PASS | independent rAF avg 165.1 fps; readout 165 throughout (agrees) |
| 30 mash all keys | PASS | 40 random key presses incl. Space/Shift, no crash, character idle afterwards, no console errors |
| 31 mouse without lock | NOT VERIFIED | |
| 32 focus loss | NOT VERIFIED | |

What the user would experience for the FAIL: nothing wrong was seen; the FAIL is for unproven acceptance criteria 7, 8, 9, 10 (spec criteria 3, 7, 8, 9).

Needed to close: a real-input run (Playwright with held keys and pointer lock, or manual play with frame timing). Playwright is not installed in the tester's own folder.
