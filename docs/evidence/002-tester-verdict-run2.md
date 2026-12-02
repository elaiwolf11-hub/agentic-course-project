# Verify run 2: 002-superhuman-jump (commit f600af7, spec v2), 2026-12-02

**Verdict: PASS**

The box-side stick from run 1 is gone. In every replay and sweep the Character ended on the ground or standing on a box top.

Environment and limits: Playwright's bundled headless Chromium, temporary profile, pointer lock faked (real mouse capture rests on the user's playtest). Build and 50/50 unit tests passed here; `init.ps1` was run by the requester and not repeated. Frame rate is headless. Heights are F3 body lengths (1 = 1.8 m). Images are in `002-superhuman-jump-2/`.

| Check | Result | Evidence |
|---|---|---|
| No stick on a box side (11, 16, 17) | PASS | run 1's reported case lands on the ground; its 4 other stuck inputs replayed at 3 timings, twice each (replay.log); late presses at 7 box approaches. Only rests above the ground were box tops (1.67-1.69, flat; on-top.png) |
| Jump height standing, running, against boxes and walls (1-3) | PASS | 1.34 (2.41 m) |
| Double jump: at top, rising, falling (4-6) | PASS | peak 2.67; kick 1.25-1.33 from the press height |
| Third press, holding Space, quick presses, 5 cycles (7-10, 29) | PASS | no extra jump |
| Double jump onto a box and stand; single jump does not (11, 12) | PASS | |
| On top: jumps work; walk off: one air jump; fall (13-15) | PASS | one box |
| Jumps near a top's rim (17) | PASS | no extra jump; creeping outward, the Character stays on top or drops to the ground. Closest jump trial was about 0.3 inside the drop point |
| Grace window (28; late press 14) | PASS | presses about 1, 32, 64 ms after leaving: full jump plus double jump; about 155, 260, 400 ms: one jump only. Timing is accurate to about 50 ms; the 80 ms trial did not start |
| Dash with jumps (18, 19) | PASS | |
| Stage edges and corners (20) | PASS | stays within 27.55 |
| Over the wall from a box top (21) | PASS (partial) | from one box, about 16 from the walls, stayed inside; no start close enough to reach a wall at peak height |
| Camera: double-jump peak at a wall, on box tops, edges, around boxes (22) | PASS | peak-plusz.png, camera-edges.png; 3 of 5 box orbit sheets viewed: inside the Stage, never in a box, no climb |
| Impatient user (26) | PASS | no errors, jumps normally after |
| Logic tests by name, README, no jumps-left display (23-25) | PASS | |
| 001 regression: movement, dash, panel, frame rate (27) | PASS | 60.1 fps headless |
