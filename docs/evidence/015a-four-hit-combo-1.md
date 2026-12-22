# 015a four-hit combo: verify 1 (full round)

**Verdict: PASS-PENDING-RULINGS.** 0 FAIL. 4 lines are INCOMPLETE and wait on the user's ruling.

- Commit 39111b27 (feat/015-punches), spec version 8. Compared against main 788f7d9. Run on 2026-12-22/23, in archive copies only.
- Version 8 settles W13 to W17. None of them touched a check line. Between 064fdca and 39111b2 nothing under `src/` changed; only tests, the log and the spec did.
- Evidence folder: `reports/agentic-course-project/015a-four-hit-combo-1/`. Raw kit output: `checks/agentic-course-project/015a-four-hit-combo/.ev-1/`.

## Counts
| Part | Result |
|---|---|
| Kit controls: self-test, K-SAME (main vs main), X-SPIN-SIGN, X-FILM-BONES, X-FILM-SEEN | all PASS |
| A: combo scenes a–f (88 tapes) | all PASS |
| F: bone films (17) | all PASS except the 3 INCOMPLETE lines below |
| P: same as main (ki, beam, keys, flight, enemies, Stickman, Run over, Test Character ×3) | all PASS, no `-ADDED` line |
| C: init, tests, type check | PASS (1091 tests) |
| C: criterion 13 | 4 MANUAL lines, all PASS (see below) |
| O: frozen old checks on the Test Character | 114 PASS, 0 FAIL, 0 SETUP, 14 REPLACED |
| Total | 467 PASS, 0 FAIL, 4 INCOMPLETE |

## INCOMPLETE lines (rulings needed)
| Check | Moment in the game | Evidence | Readings |
|---|---|---|---|
| C1-ELBOW-FEET-DOWN | Strike 3 (the spinning elbow), at its landing | Feet stay down: 4.4 cm of lift. His hips are turned 16.8° past his feet, counted from his guard (his guard already sits 6.1° off). The kit's band is: 40° or more passes, under 20° fails. | Behaviour 1 says "his feet stay down while his body turns past them, so his legs end up wound", with no amount given. **(a)** Any turn past the feet with both feet down counts, so this passes. **(b)** "Legs end up wound" means a clear wind-up (the kit's 40°), so 17° fails. The user already OK'd how the strikes look, which points to (a), but that sign-off does not state the amount. |
| C1-OWN-MOTION | The landing poses of the swing and the liver punch | The swing and liver landing poses are 0.084 m apart (mean joint gap). Every other pair is 0.29–0.42 m apart. The band is: 0.15 m or more passes, under 0.08 m fails. | "Each with its own motion" could mean **(a)** a different motion over the whole strike, or **(b)** a clearly different pose at the moment it lands. The amount is a matter of taste, and the user OK'd the looks. |
| C11-FOOT-STAYS | The standing foot at the landing of strikes 1–3 (slow and quick films) | Heel travel 5.5–7.9 cm, toe 7.9–17 cm over ±4 steps, with no pivot found. Kick: heel 1.4–1.8 cm and toe 3.2 cm, read as a pivot, PASS. | **(a)** The foot turns with the spin as part of the strike: criterion 11 says it "does not slide", and reading 19 allows a pivot. **(b)** Up to 8 cm of heel travel at the landing is a slide. Every value lies between the pass and fail bands. |
| R15-STICK-POSES | `?model=stickman`: each strike's landing and the right click's kick | `d/stick-landing-*.png`, `d/stick-rightkick.png`. The camera is behind him, so his body hides his arms. The right-kick picture was taken at kick 8 %, before the landing. The order, timing, hit and `move:` lines for the Stickman all PASS. | Whether the pictures show "its punch poses and its push as each strike lands" cannot be judged from these pictures. |

## Criterion 13 (MANUAL lines, decided from the code at 39111b2)
| Check | Result | Evidence |
|---|---|---|
| C13-LOGIC-PLAIN | PASS | The order lives in `src/sim/spiritConfig.ts:11` (STRIKES); the timing and damage in `spiritConfig.ts:36-40`; the play in `src/sim/spiritMoves.ts` and `src/sim/spiritFighter.ts`. Their imports are sim modules only, with no DOM, drawing or page clock (`spiritFighter.ts:8-20`). |
| C13-TESTS-EXIST | PASS | Run by `npm test` in node (vitest). Order: `tests/spirit-moves.test.ts` "four fast clicks land the four strikes in order…". Timing: the same file, "a strike lands clearly after its click…". Hits: `tests/four-hit-combo.test.ts:66` and `:106`. |
| C13-TESTS-RUN | PASS | 28 combo test files run on their own: all pass. |
| C13-TESTS-BITE | PASS | Strikes swapped in the order: 5 tests fail. Kick given the swing's damage: 2 tests fail. A strike made to land at the click: 6 or more tests fail ("a strike lands clearly after its click…" among them), and the run also hangs until it times out. Every file was put back (`mutant-*.log`, "restored true"). |
| C13-OLD-TESTS | PASS | All 15 changed test files are named in `docs/log.md`, with reasons that are all about the chain, the knock-away being replaced by the kick, or version 7/8 rules. |

## Old checks (Test Character)
On the commit under test: 114 PASS, 0 FAIL. The comparison lines O1-SAME-RESULTS and O1-003-12 show FAIL only because **main** failed 003-12 (a timed finish line: 3 tries, timer 181→207). On 39111b2 it passes on the first try. This is not a 015a failure; it looks like flakiness on main.

## Not covered
- How the motions feel, and whether the swing is "round". The user OK'd these.
- Reading 12, pinned in the middle of a combo, and reading 18, a right click while pinned: there is no way to make the Brute pin him on purpose.
- Reading 7: the Dash direction was checked only for S and W.
- Reading 18: the direction of the kick in the air and in Flight (015b).
- The right click's 1 s wait: only checked as clearly longer than the kick.
- Sounds, hit effects, and Flight's own combo (015b).

## Noticed, outside the checks
The key-hint bar for Spirit Warrior still reads "Left click punch · Right click slash". Main shows the same text, so no part P line catches it. The spec does not say what the hint should read. This is sent to Gemini as a mission, not judged here.
