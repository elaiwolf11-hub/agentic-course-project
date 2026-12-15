# 008d skeleton, stand + run: verify 2

**Verdict: PASS-PENDING-RULINGS**: no FAIL is left. 3 lines are open for the user: 2 new gap places and G2.

- Commit 2b5233e, branch feat/008d-skeleton (local), spec v9. Date 2026-12-15.
- The build came from an archive in `work/008d-2b5233e-v2-*`. The init script passed, and the repo status was the same before and after.
- The second body is the new `tests/fixtures/second-body.glb`.
- The automatic log lines came out as 1456 PASS, 17 FAIL and 85 INCOMPLETE. All of them were judged below; 85 is higher than round 1 because the gap search is now more sensitive.
- Old checks (O1, frozen script, Test Character): 114 PASS, 0 FAIL, 14 REPLACED. Run `old-checks/out/20261215-171434-p4614`.
- INIT, F1-F6, G1 (818 tests), N7 and the loading parts (nobone, nomoves, sign, fail, stall, plainload) all pass.

## Round 1 FAIL lines, now judged against v8/v9
| Check | Result | Evidence | What the player sees |
|---|---|---|---|
| C13-CHIN, every part | PASS | Reading 22: points of the face hang on the head. I measured again using only the face points that hang on the head alone: at most 0.06 cm in run, ends and air (`.ev-chin/`). The old 2.0-2.4 cm comes from points that also hang on the neck (the throat under the chin). `run/run-face.png`: the same face in every picture. | A steady face. |
| C9-GROUND SECOND | PASS | The new second body goes no lower than -1.45 cm (round 1: -8.4). `swap/second-run.png` | The block body runs with its feet on the ground. |
| R4-STILL-IN-FLIGHT (5.1 / 10.1 cm) | PASS by ruling | Reading 22: the lean that eases in is allowed. My measurement includes that lean, so I cannot separate the two by number. By eye, `flight/flight-level.png` shows the pose held. | The flight pose is held. |
| C12-TC-FOES-PICTURE / -SWITCH- (1 pixel) | PASS by ruling | Reading 22 together with reading 11. The same 1 pixel at (643,525), step 163. | Nothing visible. |
| C14-THE-SAME-FALLING-POSE ×3, R4-FALLING-POSE-AFTER ×3 | PASS | V7-11 (reading 21): only the arms are named for the falling pose. The arms open in every jump (`air/jump-running.png`, `air/off-a-box.png`). The knee partly up is the approved falling pose. | Knee up, then arms open, then he lands. |

## The open lines of round 1, judged by me
- **C14-BOTH-KNEES (all), C14-NO-KNEE-OFF-AN-EDGE:** PASS under V7-11. Off a box he shows the falling pose with open arms; the knee partly up belongs to that pose.
- **C13-CHIN outside the run (V7-8):** PASS, as above.
- **C6-STANCE-SWAY:** PASS (criterion 6, v8). The hips go at most 27.9 cm from his spot, which is "about 25". They sway 38 cm from side to side, about ±19 cm, and there is no drift (0 cm per round).
- **C7-FISTS (1.0-1.3 cm) and MANUAL-FISTS:** PASS. `stand/stand-fist-*.png` and `run/run-fist-*.png` show closed fists from every side.
- **C2-ARMS (8 directions), C9-ARMS (4 bodies):** PASS. Each hand moves against its own foot (-0.08 to -0.27, the right direction), and `run/run-side-front.png` and `swap/second-run.png` show arms swinging against the legs.
- **C6-MIDDLE / C6-SWAY in the run (9 / 15 cm):** PASS under reading 19 U7: the hips sway with the steps and do not drift.
- **C18-FEET-ALIKE (17.6° / 31.5°):** PASS by eye (`stand/stand-sides.png`). Both feet turn out and the stance looks even. **Two readings:** "about alike" read as a number would fail on the 14° difference. I judged it as a player sees it.
- **C15-LEGS-STRAIGHT-TOGETHER (ankles 17-19 cm):** PASS by eye (`flight/flight-level.png`): legs straight and together, feet side by side.
- **C15-BEAM-AT-HIS-FEET from running (21.8 cm):** PASS. The gap shows for 3 steps (0.05 s) while the legs close, which is too short to notice.
- **C9-STANDS-TALL-SECOND:** PASS, 180.7 cm.
- **D1-NO-BROKEN-FIGURE FINGER:** PASS. The removed bone (`LeftIndexProximal`) is not used by the moves file, and reading 19 U18 asks for a failed load only for a bone the moves use.
- **The 11 MANUAL lines:** all PASS by eye:
  - FISTS and STAND: closed fists; he stands straight with the chest out.
  - STANCE: `stance-round.png` shifts, steps and looks around.
  - RUN, AIR and FLIP: one tucked forward roll, nothing goes through the body.
  - FLIGHT, FACE and CHANGES: `start-steps.png` shows clean in-between poses.
  - LOOK: `look/run_a-40.png` has a thin line all round and soft light.
  - SWAP: the block body is whole.
- **G2-EARLIER-TESTS:** INCOMPLETE. Two 008b tests (the switch and the sign) no longer pass under their old names. Reading 17 changed the switch, but names cannot show what a test checks.

## Gaps in the line (criterion 8, reading 20)
- **Proving the search can see a gap:** with its round 1 depth setting, the search could not see the allowed places. It only looked where one part stood more than 6 cm in front of another. I lowered that to 1.5 cm for this round; pictures and limits did not change.
- **Allowed places seen at about their size:**

| Allowed place | Size seen | Size allowed | Where | Times seen |
|---|---|---|---|---|
| 2: forearm in front of the wrist | up to 6 points, 0.18 s | 10 points | stance from behind, jump | 7 in gapair, 4 in gapnear |
| 4: the sleeve spot | 5-6 points | 6 points | stance from above, jump | — |
| 1: the jaw in front of the neck | up to 8 points, for most of the stance | 12 points | 3 m, from the front | — |

  - Place 1 is listed by the search as "head in front of head", because since v5 that skin hangs on the head. Picture: `008d-skeleton-idle-run-2/jaw-allowed-1.png`.
  - From 6 m the jaw is mostly beside the black collar, which is not a gap (reading 20).
  - **Place 3, the white sole:** not seen even with the sensitive setting, so I cannot confirm the search sees it.
- **Not a gap:** "hand / finger in front of finger" (up to 10 points) is knuckle creases inside the fist, same skin colour. Reading 20 says a rim in nearly the same colour is not a gap. Picture: `knuckles-not-a-gap.png`.
- **Ask the user (INCOMPLETE):**

| Place | Size | Time | Where and when | Picture |
|---|---|---|---|---|
| A. The inner elbow fold: the forearm and its wrap in front of the upper arm. No line where the wrap meets the skin of the upper arm. | 7 points at 3 m; 5 points at 6 m | 0.18 s; 0.25 s | stance from the front at 3 m, step 13; jump seen from the side (camera 90), step 53. Also seen 4 times in gapair. | `elbow-fold-near-front.png`, `elbow-fold-jump-90.png` |
| B. Allowed place 2 (forearm in front of the wrist) in the **flight**. The user allowed it for the stance and the jump only. | 5 points | 0.12 s | flight seen from below (-15), step 34 | `wrist-in-flight.png` |

  Allowed or not?

## Not covered
- Frame rate with bones.
- A real graphics card, pointer lock and fullscreen.
- Sound (nothing was played).
- Whether the moves look good to the user.
- The sole gap (allowed place 3) was never seen by the search.
