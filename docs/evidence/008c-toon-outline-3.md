# 008c soft light and thin outline: verify 3 (short re-check 2)

**This was a short re-check, not a full round.** It ran only the checks behind the failures of report 2 and behind the two new rulings.

**Verdict: PASS.** Nothing failed and nothing is INCOMPLETE.

- Branch `feat/008c-toon-outline`, commit `7909569`, spec 008c v7 and 005 v1.13.
- **No full run is owed.** The full round ran on `8bbd21f`. Since then nothing under `src/` changed, only three files under `docs/`. The built game is the same, byte for byte.
- The points left open by the full round (report 1) and by report 2 are now settled: F1, F2 and I1 by the 008c rulings, 005-D1 by 005 v1.12, 005-G2 by 005 v1.13.
- The repo is unchanged.

| Check | Result | Evidence |
|---|---|---|
| F2, free fight with both Enemies (6; T15; v7 ruling) | PASS | 600 steps, seen from three directions. The Ninja's arms and legs are at another point of their swing on 57 steps, up to 163 mm. Only arms and legs differ; shoulders and hips, size, colours, body and head are as in 008b |
| The picture of that fight (6; T15) | PASS | 300 pictures, 28 with changed points, up to 928 in one. Every changed point is on an Enemy's arm or leg or in its shadow. Both games draw the same shapes in the same colours on every step, so there is no line or new light on an Enemy |
| Control: the same fight with the swing started at the same point in both games (6) | PASS | no difference at all: 0 limbs, 0 changed points. For this control I changed which random numbers both games use while loading, so it is extra evidence, not the shipped game as it is |
| Pinned by the Brute (6; T15; v7 ruling) | PASS | limbs at most 0.03 mm away, 2 of 30 pictures with one changed point, each on such a limb. In the control: 0 |
| Enemies erased, beaten, coming back, Run over, the Ninja's throws (6) | PASS | 0 changed points |
| His moves, with the line and the light on him (5, 6) | PASS | 0 changed points away from him |
| Same hits, damage, positions and states (8; behaviour 3) | PASS | every F3 value equal on every step; the edge of each reach is the same |
| Old check 005-G2, corrected script (005 v1.13) | PASS | 4 of 4 runs, 31 leaps judged, 1 left out as cut off |
| Install, tests (693 of 693), build, smoke, model file | PASS | `work/008c-7909569-init.log`, `.ev-recheck2/unit.log` |

## Old check 005-G2: what I changed in the frozen script
- **The change:** 005-G2 leaves out a leap when the recording ends while the F3 panel still says "leaping" and no landing was recorded.
- **Unchanged:** at least 3 different heights per leap, the other parts of 005-G2, and every other check in the script.
- **Tried on 62 saved fights:** 16 of 502 leaps are left out. Only the two known cut-off cases turn from FAIL to PASS. The other 486 leaps still fail when I freeze their height as a test.
- **One limit:** a Brute that hung in the air until the recording ended would also be left out. The result line therefore lists every leap left out, with its time in the air. The one in this round was 0.2 s.
- The old version is kept in `old-checks/out/`, and the change is in the README's change log.

## Other lines of the 005 group
- They ran along with 005-G2 and none failed.
- 005-D1 could not be judged in 1 of the 4 runs: the first throw hit something in the air and the other two started at that same spot. The script calls this SETUP, which is not a verdict on the game. It passed in the other 3.

## Kit changes during this re-check
- I matched the 008c checks to the v7 ruling and added the side views of the free fight.
- **I widened one limit after seeing this build.** My first version left 5 single points unexplained (the largest differed by 22 of 255). Three lay just outside the edge of a limb's shadow, so I widened that edge from 10 to 15 cm. For the other two I now count every arm and leg of an Enemy, also one that moved by less than I can measure. In the control, where the swing is equal, none of these points differ, so they come from the swing. The judged run came after this change.
- A stand-in game with a wrong look on the Enemies still fails these checks.
- The trial logs are in `.ev-recheck2-trial/`.

## Not covered
- Everything else of 008c (light and line in detail, loading, Test Character) and the other old checks. They passed in the full round on the same game code, apart from the points settled above.
- A real graphics card, the real pointer lock, and sound (attempts are only counted, none were made).

## Evidence
- `checks/agentic-course-project/008c-toon-outline/.ev-recheck2/`: logs of all parts. `ninja-side55-162.png`: the Ninja in the free fight, left 008b, right 008c.
- Old checks: `work/008c-7909569-old-g2/r1` to `r4`.
