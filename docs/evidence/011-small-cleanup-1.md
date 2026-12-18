# 011 small cleanup: verify round 1

**Verdict: PASS-PENDING-RULINGS** (0 FAIL, 1 INCOMPLETE)

- Commit under test: b3c58a931ab07ba5253c549fcd1d329bd1b64653 (branch chore/011-small-cleanup, spec v5). Starting commit: main 41354d5.
- Built and run from archive copies (`work/011-b3c58a9-v1-src`, `-base-src`). REPO `git status` was the same before and after.
- Checked against spec v5's wording rulings W1-W19. Where a ruling changes how `checks.md` (written for v3) reads a line, the line names the W number.
- Evidence folder: `checks/agentic-course-project/011-small-cleanup/.ev-1/`.

## Controls
| Check | Result | Evidence |
|---|---|---|
| K-SAME (starting game against itself, blows + beam) | PASS, no FAIL | The base build against itself shows the same 1-7 pixel drift on flight and body-hit pictures (0 after the allowance). The drift is in the renderer, not the change. |
| K-SENSE (other random numbers in the new game) | Works | P-ENEMIES-SPAWNS-PLAY FAIL from step 3, so the replay does see differences. |
| X-LOCK, X-OK (all parts) | PASS | Fake pointer lock held; every debug-hook call answered ok. |

## C1. The game plays as on main
| Check | Result | Evidence |
|---|---|---|
| C1-TEST-NEW / C1-BUILD-NEW | PASS | `npm test` and the build exit 0. |
| C1-TEST-BASE / C1-BUILD-BASE | PASS | Both exit 0. |
| O1 old checks (Test Character), new commit | PASS | 114 PASS, 0 FAIL, 0 SETUP (14 REPLACED, 1 INFO). Took 18 min 23 s on port 4610. No timing check failed, so there was nothing to re-run alone. |
| O2 (INFO) | Not run | O1 had no failing line, so W2 needs no base comparison. |
| P-* PLAY and SOUND (blows, ki, beam, enemies, tc, stickman: 49 scenes) | PASS, all | Every F3 line and every piece of HUD text was the same at every step. Neither game started any sound (W19). Every gate was met. |
| P-* PICTURE | PASS, all (W1) | 45 pictures match pixel for pixel. Five differ by 1-7 raw pixels and by 0 after the allowance: BEAM-FLIGHT, BEAM-BODY-HIT, BEAM-BODY-HIT-NINJA, KI-SUPER-MENU and STICKMAN-FLIGHT. W1 says "the same as a player can see", and K-SAME shows the same drift on base against base, so these count as PASS. |
| P-*-ERRORS | PASS | No page errors and no console errors. |

## C2. Spirit Warrior's moves leave combat.ts
| Check | Result | Evidence |
|---|---|---|
| C2-COMBAT-SIZE | PASS | `combat.ts` is 389 lines, counting every line (W3, W4). It was 758 at the start. |
| C2-ADDED-SRC-SIZE | PASS | New files: aimLine 37, bruteFight 197, feetBeamMove 104, fightHost 24, spiritFighter 187. |
| C2-ADDED-OTHER-SIZE (W5) | PASS | Every new test and doc file is under 400 lines (`tests/fightSetup.ts` is 70). |
| C2-HARD-LIMIT | PASS | No `.ts` file reaches 800 lines. |
| C2-MOVES-OUT (W6, W7) | PASS | `combat.ts` keeps only the hand-offs: `spirit.beforeStep` (:210), `spirit.attack` (:296), `flyKiBlasts` (:236), `runOverReset` (:384), and getters that pass values through (:114-124). The move rules live in `src/sim/spiritFighter.ts`. W7: flight is not built yet. |
| C2-MOVES-CLASS | PASS | `SpiritFighter` (`src/sim/spiritFighter.ts:27`) is outside `combat.ts`. |
| C2-BEAM-CLASS (W8) | PASS | `FeetBeamMove` (`src/sim/feetBeamMove.ts:13`) holds the beam's state and its body hits. Its run-over reset is at :98-102. The fight calls it from outside, which W8 allows. Reading 1 is kept: the comment at :98 says the held time stays. |
| C2-TC-STAYS (INFO) | Recorded | The punch and slash are still in `Combat` (49 mentions). |

## C3. The fight tests share one setup
| Check | Result | Evidence |
|---|---|---|
| C3-COPIES-BASE (INFO, W9) | Recorded | At 41354d5, six files built their own fight and step function: feet-beam-combat, ki-blast-burst-combat, move-report, spirit-combat, spirit-ki-combat and spirit-stun. Five of them stepped without `beforeStep`; move-report used it. |
| C3-SHARED | PASS | `tests/fightSetup.ts` `gameStep`: `combat.beforeStep`, then `sim.step`, then `combat.step`, the same line as `src/main.ts:180`. |
| C3-USED | **INCOMPLETE** | All six now import `fightSetup`. One test, `tests/feet-beam-combat.test.ts:61-65` ("L4-NO-CARRY"), still writes its own 12-step loop. The loop uses the game's order and was already there at the start. **Reading A:** this loop is the game stepped "in its own way", so it should go through `gameStep` (FAIL). **Reading B:** only the copied setup had to go, and a loop that already uses the game's order is fine (PASS). The user rules. |
| C3-SAME-TESTS | PASS | Every test title kept; no file has fewer `expect(`. |
| C3-SAME-CHECKS (W10) | PASS | In the six diffs, only constant names change: `COMBO_BLOW_DAMAGE` became `BLOW_STATS.damage`, and so on. C6-VALUES-BY-NAME shows the values are the same. No game code changed because of a test. |
| C3-VITEST-NEW / BASE | PASS | 843 of 843 now; 833 of 833 at the start. |
| C3-NO-TEST-LOST | PASS | No test names gone. |

## C4. Repeated code written once
| Check | Result | Evidence |
|---|---|---|
| C4-SHADOW | PASS | `castFigureShadow` (`src/render/characterLook.ts:62-66`) is used by `modelFigure.ts` and `stickman.ts`. Only the stage and the sun set `castShadow` themselves. |
| C4-BEAM (W11) | PASS | `layRod` (`src/render/kiView.ts:38`) is called for the wave (:128) and the feet beam (:148). |
| C4-LOOK | PASS | Covered by the PICTURE lines above. |

## C5. README Controls
| Check | Result | Evidence |
|---|---|---|
| C5-README (W17) | PASS | One table with one row per key. Every Spirit Warrior move is listed, and the Test Character's rows are kept. |
| C5-NINJA-KEYS (W18) | PASS | The Insert and Home rows are there. |
| C5-KEYS-TRUE | PASS | The play scenes press exactly the keys the table gives, and each scene's move happened on both games (gates met). |

## C6. Read-only per-move stats
| Check | Result | Evidence |
|---|---|---|
| C6-BASE-COUNT (W12) | 52 | Matches the spec. |
| C6-DOOR-EXISTS | PASS | `getMoveStats` is exported from `src/sim/spiritConfig.ts:113`. |
| C6-IDS (W14) | PASS | The ids are blow, knockAway, finisher, kiBlast, wave, feetBeam and bodyHit. His own numbers come through `getSpiritStats()`. |
| C6-VALUES / C6-VALUES-BY-NAME | PASS | All 52 numbers are found with the same values, each under a matching name in its own record. |
| C6-LOOSE-LEFT | PASS | 0 loose numbers left. |
| C6-RUNTIME-THROWS, C6-RUNTIME-MORE (W16) | PASS | Setting, adding and deleting a value throw for every record. The records have no nested values. |
| C6-TYPES-REFUSE, C6-TYPES-NESTED (W15) | PASS | Every assignment is refused with TS2540 (the control line was compiled). There are no nested fields to test. |
| C6-ONE-DOOR | PASS | Game files import only the `get…Stats` functions. |
| C6-ONE-DOOR-TESTS (W13) | PASS | Tests import `MOVE_IDS`, which is the list of ids, not a move's number. Tests read numbers through `*_STATS` records. |

## Not covered
- What the game sounds like through speakers. Sound is checked as the list of sounds the game starts.
- The real GPU in a headed browser, the published site and the installed app.
- Scenes outside the fixed set: every scene starts from one spot.
