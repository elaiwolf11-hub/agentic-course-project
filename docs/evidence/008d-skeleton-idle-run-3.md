# 008d skeleton, stand + run: short re-check 3

**This was a short re-check, not a full run.** It covered only the 3 open lines of round 2, reading 20 (places 2 and 5), reading 23 (G2), and install, tests, build and smoke. No old checks ran.

**Verdict: PASS**: everything that ran passed, and no file under `src/` changed since the last full run (round 2, 2b5233e).

- Commit 2fb6402, branch feat/008d-skeleton (local), spec v10. Date 2026-12-15.
- Built from an archive in `work/008d-2fb6402-v3-*`. `src/` and the built game are byte-for-byte the same as round 2's.
- Repo status was the same before and after.

| Check | Result | Evidence | What the player sees |
|---|---|---|---|
| INIT (install, tests, build, smoke) | PASS | `init.ps1 OK: install, tests, build and smoke test all passed.` | The game starts. |
| F1-F6 (files in the commit and the build) | PASS | unit log | — |
| G1 (whole test suite) | PASS | 818 passed (818) | — |
| G2 (earlier tests) | PASS | Two 008b tests no longer pass under their old names. I read both changed tests against 008c (24a6b4f). **Loading sign:** the old line "`?model=rodin` shows it" became "the plain link shows it, `?model=stickman` does not". The list that checks the sign follows the model now also holds 3 Stickman addresses, and still holds `?model=rodin`. **Model:** the old assertions that the plain link and `?model=other` show *no* model are reversed, as criterion 20 asks. `?model=stickman` gives the Stickman, and the Test Character never gets the model (kept from 008b). Nothing else changed. This matches reading 23. | — |
| Gap A: inside of the elbow (reading 20, place 5) | PASS by ruling | Seen again at the same size: 7 points / 0.18 s at 3 m (stance from the front, step 13), 5 points / 0.25 s at 6 m (jump from the side, step 53). Allowed: 7 / 0.18 and 5 / 0.25. Pictures: `008d-skeleton-idle-run-2/elbow-fold-*.png` | A tiny missing line inside the elbow, allowed by the user. |
| Gap B: wrist in the flight (reading 20, place 2) | PASS by ruling | 5 points / 0.12 s, flight seen from below, step 34. Allowed: 5 / 0.12. Picture: `008d-skeleton-idle-run-2/wrist-in-flight.png` | Allowed by the user. |
| The rest of the gap search (gapnear, gapair, gapview) | PASS | Every gap line came out the same as in round 2, so the round 2 judgments still hold: places 1, 2 and 4 at about their allowed size, and the knuckle creases are not a gap. | — |

## A note on the gap search
The kit's default depth setting cannot see the allowed places (round 2 found this): a first run with it returned no places at all. That run is set aside in `.ev-r3-default` and is not used. The run that counts used round 2's sensitive setting.

## Not covered
- Everything outside the lines above: old checks and every other browser part. They are not needed, because `src/` and the build did not change.
- Frame rate with bones, a real graphics card, pointer lock and fullscreen.
- Sound (nothing was played).
- The sole gap (allowed place 3): the search still never sees it.
