**FAIL**: 005-brute-feel, verify run 4 (2026-12-04). Branch `feat/005-brute-feel`, commit `a017396`, spec v1.7.

One defect fails the feature: **after stepping off the 3 m box, the Brute can stay standing on the Character's head and never slide off.** Run 3's pin defect did not appear on open ground.

## Failure

| Check | What I did | Expected | Happened | Evidence | What the user experiences |
|---|---|---|---|---|---|
| Step-off onto the Character (item 2, criterion 2) | Character standing still on the ground, about 1 m from a face of the 3 m box; Brute walked off the top onto it | Item 2: the Brute "slides off and comes down beside the Character (pushed off to the side if it would otherwise stay balanced on the Character's head, for example when wedged against a box face)". It ends beside the Character, not over it (at least about 0.83 m from its centre) | The Brute never came down (0.28 m and 0.42 m from the Character's centre). It stayed on the head: 14 s in one case (until the run ended), over 20 s in the other. State "chasing", no attack, no slide. In the second case walking away freed it | `005-brute-feel-4/stuck-1.png`, `stuck-1.json`, `stuck-2.png`, `stuck-2-after-20s.png`, `stuck-2.log` | The Brute parks on my head and does nothing. My HP regenerates to full. It stays until I walk out from under it |

- Seen 2 times in about 95 step-off attempts (many attempts did not end in a step-off onto the Character). Both at the same face of the box, Character 0.9-1.1 m from it, Brute about 0.4 m off the Character's centre towards the box. Other step-offs onto the head slid off in about 0.6 s.
- No damage, pin or "pinned: yes" in either case.
- It is a step-off, not a leap or a hop onto the Character: the Brute walked across the box top and came down. In the first case the panel read "jumping" for some frames of the descent, but its feet only fell from the 3 m top and never rose above it.
- The failure is not about the 0.5 s in criterion 2 (timing is not judged): the Brute did not come down at all.

## Run 3 defect: pin ending
103 pins tallied. **101 good**: Brute down at most 0.44 m from the spot, Character at least 4 m away 0.5 s later. A mid-pin screenshot shows the Brute on the head, not inside (`pin-mid.png`).

The other 2 were next to an obstacle, so I did not fail on them:
- **Stage corner:** the Character could not be thrown (0 m); the Brute ended 2.5 m away.
- **Beside a box:** the Character was thrown 1.7 m sideways; the Brute ended 2.2 m from the spot. That the box blocked the direct throw is my inference.

In both, the Brute's distance (2.2 and 2.5 m) is about the same as in run 3's bad pins (2.0-2.6 m). `box-beside-spot.png` shows a box face right beside the second spot.

Two readings of "the Brute comes down where the Character stood" here: (a) it always applies, so both are defects; (b) a wall or box stops the throw, so the Brute's end spot is not judged. I applied (b). **This needs the user's call.**

## Checks

| Check | Result | Evidence / numbers |
|---|---|---|
| Install, tests, build, smoke | PASS | 241/241 tests, 27 files (`init.log`) |
| A1 solid bodies | PASS, partial | 6 spots. Close readings at one spot repeat run 3's reader errors and were not re-traced. Dash still slides past |
| A2 step-off | **FAIL** | above |
| A3 overlap over all logs | not fully judged | No visible merge in the screenshots I opened |
| B1 cooldown | PASS, with a note | Gaps 8.3-8.5 s typical, none under 8.3 between real leaps. A few 9.1-11.1 s while my script had not kept the range; not judged |
| B3 no leap inside 5 m | PASS | one take-off per hold, then none |
| B14 leaps at 5-8 m | PASS | take-offs at 6.3-8.8 m, gaps 8.4-9.6 s (range hold weak) |
| B2/B4/B5 crouch, arc, accuracy | PASS | crouch 0.27-0.32 s; peak 4.49 m; at most 0.33 m off line; touches the standing Character at the spot |
| B6 sideways dodge | PASS | no pin, no damage in 3 clean tries |
| B7 pin | PASS on open ground | pinned 0.15-0.22 s, one 10 HP after it, lift 0.6-0.64 m, first landing mostly 4.5-4.8 m (band 3.4-4.6; excess within my 0.3 m error). Odd high-lift or short-landing values disagreed with the panel: reader errors |
| B8 leap shockwave | partial | hits seen with 10 HP; most dodge landings fell at 2.9 m (grey band) |
| B9 re-check during crouch | UNVERIFIED | cancelled crouches seen, not staged |
| B10 airborne target | mostly UNVERIFIED | 3 tries with a key held landed 0.31-0.35 m from the predicted spot, 1 other 0.27 m, 1 double-jump dodge 0.18 m. Not counted: 2 key-held tries read 1.24 m and 2.21 m off, with leaps from a box or platform top. In the first my script took the take-off moment too early. In the second it estimated the Character at 13.6 m/s, above the 10.8 m/s run speed; at run speed the predicted spot is about 0.25 m from where the Brute landed (hand estimate, `airborne-held-rows.json`). My predictor's validity gate was not met; jump off a box not staged |
| B11 leap down | PASS (incidental) | leaps from the 3 m top to the ground seen |
| B12 highest platform | PASS | no leap, only hops |
| B13 leaving never leaps | PASS | no "leaping" state while leaving |
| C1 head, reach-up | PASS | no damage on landing; punch about 1.5 s after landing, 25 HP, throw 12.0-12.1 m, lift 1.26-1.3 m (strike 1.23-1.31) |
| C2 jump off | PASS | no damage in the next 1.5 s |
| C3 attacks from the head | PASS, with a risk | punch 10; slash 15 only with the aim raised; 0 with the aim lower |
| C4 stands while ridden | PASS | moved at most 0.38 m, mostly under 0.15 m; no hop |
| C4b leaving Brute ridden | not run | |
| C7 hang on head edge | PASS | 0 hangs in 40 tries |
| D1 knockback | PASS | strike 7.7-7.8 m; shockwave 4.6-4.75 m |
| E1 shockwave rules | PASS as far as judged | the mismatches I read looked like pin damage, airborne cases or a second landing of one leap; not every row traced |
| E2-E4 box, low step, roof | not run | |
| F1 blocked leaving (criterion 11) | **UNVERIFIED** (fourth run) | The one try flagged as blocked got past and walked on. Only the project's unit tests cover it |
| G panel lines | PASS | both lines on every row sampled |
| H4 frame rate | PASS | 60 fps, run alone |
| H5 no sound | PASS | no audio calls |
| I2 box top | PASS | 3 m box: 8 of 8 side hits, one 10 HP each, no pin; lift 0.32-0.47 m (one try under my band, about 0.4 m) |
| I4 Run over from a pin | PASS | one Run over, 100 HP, moves again |
| J1 impatient player | PASS | no errors, HP 40-100 |
| H2, H3 (other than fps), H6, blocked-arc leap, C5, D2, I3, I5 | not run | |

No console errors in the logs read.

## Spec readings (two ways to read it)
| Line | Readings | Applied |
|---|---|---|
| Pin ending by a wall or box (criterion 6) | see above | (b), needs the user's call |
| "Noticing" (item 16) | shown at the head landing / shown when it notices, about 1 s later | second; the build does that |
| Overlap | collision shapes / visible figures | both looked at |
| Dash against the Brute | never ends on the far side / only never inside | only never inside (spec wording) |
| Airborne target (v1.7) | at a box edge, the Character's centre or body width; arc meeting a box side | not separated by any measured case |
| "Stops at once" | short stop of the stride allowed | allowed |

## Limits
- Positions come from the F3 panel (about every 4th frame) and drawn parts; the drawn-part reader is wrong during pins.
- Up to 3 scripts ran side by side; stale "running" markers could not be cleared (blocked by a safety check), so ran-alone flags are unreliable. The first pin batch (18 leaps) and the frame-rate run were alone.
- Head mounts and several airborne setups often failed in my scripts.
- Headless Chromium with fake pointer lock. No sound played.
