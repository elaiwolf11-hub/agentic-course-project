# 014 normal flight: verify 4 (short re-check)
**PASS** (0 FAIL, 30 PASS, 0 INCOMPLETE)

**This was a short re-check, not a full round.** It ran only the checks behind the INCOMPLETE of report 3 (C3-S-INTO-THE-BRUTE, 4 scenes), criterion 3 for S, reading 33, and install, tests, build and smoke. No old checks ran.

Commit under test: `93f072d` on `feat/014-normal-flight`, spec 014 **version 9**. Date 2026-12-19.
Last full run: round 3 on `d91036d`. Between the two commits only `docs/log.md` and `docs/specs/014-normal-flight.md` changed: nothing under `src/`, no test. The built game is the same, file for file, as the one of round 3. So no full run is owed. REPO untouched.

| Check | Result | Evidence |
|---|---|---|
| **C3-S-INTO-THE-BRUTE** at the **Stage** wall, 2 scenes (reading 33) | PASS | S held 2 s straight into the **Brute** behind him, which hangs in its jump: 0 m, still in **Flight**, HP 75 all the time. The **Brute** is what stops him: with it put elsewhere, S from the same spot moves him 27 to 28 m straight back. |
| **C3-S-INTO-THE-BRUTE** at a box, 2 scenes (reading 33) | PASS | The same: 0 m into the **Brute**, 28 m without it. |
| S a little past the **Brute** | recorded | Camera 2° to the side or more: S gets him 17 to 21 m away, at the wall and at the box, as in round 3. |
| S in the corner, **Brute** near, 2 scenes | PASS | He gets away. |
| Criterion 3: S opposite to the camera, 8 camera angles | PASS | 60° up to 70° down: within 0.2° of the opposite way; level where W is level. |
| S: gathers speed, glides to a stop, fast and back to regular (4 lines) | PASS | 15.0 m/s, 40.0 m/s with Shift, back to 15.0; glides 2.7 m to a stop |
| W with the normal view; keys together (7 lines) | PASS | level; never faster together than alone |
| Install, tests, type check, build (4 lines) | PASS | 1004 of 1004 tests pass in 101 files |
| Smoke test | PASS, on another port | see below |

Picture: `reports/agentic-course-project/014-normal-flight-4/S-into-the-Brute.png`. No errors in the browser's console.

## The smoke test and port 4173
- `init.sh` itself was **not** run. Its smoke test needs port 4173, and that port is held by a preview server left over from verify round 1 (process 45912, started 2026-12-19 14:28, serving the build of `3d05761`). It was not started by this session, so it was left running.
- The same steps were run one by one instead, with the smoke test on port 4861. The page was there with its canvas and its frame-rate readout, and it was this build's own page.
- **Correction to rounds 2 and 3:** that server was already running then, so the smoke part of `init.sh` in those rounds most likely looked at round 1's page. Today's smoke test covers it for round 3, because its build is identical. The other checks of those rounds use their own servers and are not touched by this.

## Runs repeated
The two wall scenes were run three times. In the first two, the tester's own script could not put the **Brute** elsewhere (the spot was refused), so its "without the Brute" comparison was not valid. That was a fault of the script, not of the game. In all three runs S into the **Brute** gave the same 0 m.

## Spec lines with two readings
None left in what was checked.

## Not covered
Everything outside the list at the top; for that, report 3 stands.
