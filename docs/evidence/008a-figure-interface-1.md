# 008a figure interface: verify 1

**Verdict: PASS** (0 FAIL, 0 INCOMPLETE; old checks 114 PASS / 0 FAIL)

- Branch `feat/008a-figure-interface`, commit `e731096`, spec v2. The checks were brought in line with rulings W1-W11 before the run.
- Judged by playing the 007d game (`f6b043d`) and this build side by side with the same inputs, and comparing the picture and the F3 lines.

## Results
| Check | Result | Evidence | What the user would experience (FAIL) |
|---|---|---|---|
| Init script | PASS | install, tests, build and smoke test OK; repo unchanged | |
| Criterion 1: without `?debug=1` | PASS | 0 changed pixels; on-screen text and F3 lines as in 007d; no `move:` line | |
| Criterion 2: walk, punches, push, finisher, flight, pin | PASS | every frame as in 007d; a punch while walking: see note 1 | |
| Criterion 3: `move:` line, place and format | PASS | above the three hook lines; whole numbers 0-89 seen, never `100%` (W7) | |
| Criterion 3: the right name while the pose shows | PASS | right, left, right, left; push; superman; pinned. Trails the pose by at most one panel redraw (W3) | |
| W4, W11: arms | PASS | a ki blast with no punch before it is right; it never changes the next punch's arm; right arm again after the combo resets | |
| W5: moves the list does not name | PASS | jump, double jump, dash, charging ki, the fall after a flight, thrown by a strike or after a pin: all `none` | |
| W8, W10: overlaps | PASS | `pinned` over punch; `superman` over punch, push and ki blast; `push` over punch; the drawn pose as in 007d | |
| Criterion 4: launch heights and hits (W1, W2) | PASS | ki blast, wave and Test Character slash: hit and miss the same at every height tried. Feet beam level, up and down: same flight, same damage behind | |
| Criterion 5: Test Character, Brute, Ninja | PASS | frames and F3 lines as in 007d; Test Character's punch names its 007d arm, slash reads `none` (W9) | |
| W6: hits, HP and positions on the same step | PASS | F3 lines equal on the same step (note 2) | |
| Unit tests | PASS | Vitest 630/630, no browser; all 619 earlier tests still pass; new tests named for the progress, the order and the hand point (names cannot show what a test checks) | |
| Errors and sound | PASS | no page or console errors, no audio calls | |
| Old checks (frozen script, `?character=test`) | PASS | 114 PASS, 0 FAIL, 0 SETUP, 14 REPLACED, run alone (`old-checks/out/20261212-232534-p4611/summary.md`) | |

## Notes
1. **Punch while walking.** The punch pose ends one game step (1/60 s) later than in 007d. Reading 1 allows this. My tool marked that single frame as a miss in 3 of 4 runs; on it only the punching arm differs, and the legs and body are identical. In the other run the 007d game did not repeat itself on this line (page-load drift, note 2). I judged the line PASS by hand under reading 1.
2. **Misses in the first run that did not come back.** They came from my tools, not the game:
   - The F3 panel reached into the filmed area and is one line taller with `move:` (4 look lines). It is now hidden in the frames.
   - Some page loads play one step out of phase with others, and the 007d game does this against itself too. It hit 20 lines in one part and 2 in another. Each of these lines later matched 007d exactly: the 20 in all 3 repeats (except the line in note 1), the 2 in 2 of 3 repeats. The only line still marked was the one in note 1.
   - The one-step drift means a rare one-step difference in play could hide in the noise; none was seen in any exact run.

## Not covered
- The rising percentage step by step (reading 7 leaves it to a unit test).
- Whether the drawing code and the combat code read the same hand point (reading 4): not visible in play.
- The super menu held open; real sound (logs only); the real mouse lock and fullscreen; window sizes other than 1280 x 720.
