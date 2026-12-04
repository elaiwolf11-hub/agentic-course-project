**FAIL**: 005-brute-feel, verify run 3 (2026-12-04). Branch `feat/005-brute-feel`, commit `a42f15d`, spec v1.7. Last allowed round.

One defect fails the feature: **about 1 pin in 5 ends wrong**. The Character takes the 10 HP but is not thrown, and the Brute ends 2.0-2.6 m away instead of where the Character stood.

## Failure

| Check | What I did | Expected | Happened | Evidence | What the user experiences |
|---|---|---|---|---|---|
| Pin ending (criterion 6, item 9, readings v1.4-4/9, v1.5-4, v1.6-1/4) | Let leaps land on a Character on the ground, mostly standing still; tallied every pin of the round | Pushed clear, about 4 m on open ground; the Brute comes down within about 1 m of where the Character stood | **16 of 80 pins** (2 of 14 in a run done alone with no keys pressed). The Brute comes down 2.0-2.6 m from the spot. The Character has usually moved only about 0.2 m half a second later | `005-brute-feel-3/pins.json`, `bad-pin-still-1.json`, `bad-pin-still-2.json` (frame logs) | I get squashed, lose 10 HP and stay where I was. The Brute hops down beside me and in some cases starts winding up a strike well under a second later |

- The two outcomes do not overlap. In the 64 good pins the Brute comes down at most 0.44 m from the spot and the Character is at least 3.46 m away 0.5 s after the push starts.
- Seen at several places (stage middle, an open spot, beside the 3 m box, the course area).
- In a few bad pins the Character did move later (up to 2.8 m at 0.5 s), in runs with keys held or as the Brute walked on.

## Fixed since run 2
- No mid-air soft lock: 0 hangs in 40 aimed jumps at the head's edge.
- The push after a good pin now has lift (0.61-0.64 m, same as an ordinary shockwave).
- On the 3 m box top: 8 of 8 leaps are side hits with exactly one 10 HP, no pin (`box-top-side-hit.png`).

## Checks

| Check | Result | Evidence / numbers |
|---|---|---|
| Install, tests, build, smoke | PASS | 239/239 tests, 27 files, none skipped (`npm-test.txt`) |
| A1 solid bodies, 5 spots (a sixth was not reached) | PASS, with a note | Resting contact 0.93-1.02 m. Two closer readings were my reader's errors (panel showed the Brute in the air, or 1.08 m). A dash ends on the far side at every spot: it slides round, not through. My written line forbids ending on the far side; the spec does not, so I judged by the spec |
| A2 step-off onto the Character | PASS | 5 real step-offs: rests on the head, slides off, ends 2.1-2.4 m away; no damage, no pin. Ring on step-off not checked by screenshot |
| A3 overlap over all logs | PASS | Panel-value scan: one 0.25 s case, at the start of a head punch. No visible merge found |
| B1 cooldown | PASS | Gaps 8.30-8.58 s typical, none under 6.8 s. Gaps of 9.1-11.9 s occurred while I did not keep the Character in range; not judged |
| B2 crouch and window | PASS | Crouch 0.25-0.32 s, take-off from about 15 m, crouch starts at once |
| B3 no leap inside 5 m | PASS | No take-off under 4.25 m |
| B14 leaps at 5-8 m | PASS, partial hold | Take-offs from 4.8-8.9 m seen; my script kept the distance only 21-39% of the time |
| B4/B5 arc and accuracy | PASS | Peak 4.49 m, at most 0.28 m off line; lands on a standing Character |
| B6 sideways dodge | PASS | Lands 0.17-0.82 m from the old spot, no pin |
| B7 pin | **FAIL** | Good pins: still 0.17-0.22 s, one 10 HP after the pin, lift 0.61-0.64 m, first landing 4.5-4.75 m (band 3.4-4.6; the excess is within my ±0.3 m). Bad pins: see Failure |
| B8 leap shockwave | PASS | Hits at 1.8-2.4 m take 10; 2.9-3.1 m is the grey band |
| B9 re-check during crouch | UNVERIFIED | Crouch not beaten cleanly |
| B10 Character in the air | PASS for what was staged | Straight-up jumps and short jumps with a key held: within 1.12 m of the predicted spot (one case 1.47 m was a side touch on the still-airborne Character; not judged). Long running jumps (2 m or more): UNVERIFIED. Dodge after take-off: only 1 try, too small a dodge: UNVERIFIED. Jump off a box: UNVERIFIED. Held-key reading not separated (largest split 0.12 m) |
| B11 leap down from a box | UNVERIFIED this run | Brute not staged on a box top (passed in run 2) |
| B12 no leap at the highest platform | PASS | No leap while the Character stayed up |
| B13 a leaving Brute never leaps | PASS | No "leaping" directly after "leaving" in any log |
| C1 head and reach-up punch | PASS | No damage or bounce on landing; "noticing" at about 0.95 s, 25 HP at about 1.55 s; throw 12.04-12.24 m, within 9°, same lift as a strike; wind-up visible (`reachup-2.png`) |
| C2 jump off during wind-up | PASS | 4 tries, no damage in the following 1.5 s |
| C3 attacks from the head | PASS, with a risk | Punch 10. Slash 15 only with the aim slightly up; 0 at five other aims |
| C4 stands while ridden | PASS | Moved at most 0.13 m, no hop. Most mounts caught a slow or standing Brute |
| C4b leaving Brute ridden | UNVERIFIED | 0 counted tries (it was chasing by the time of each mount) |
| C5 earlier wind-up misses a rider | not run | |
| C6 no leap with a rider | PASS | none |
| C7 hang on the head's edge | PASS, with a risk | 0 of 40. The follow-up script met one hang that ended by itself, then hit my time limit |
| D1 knockback | PASS | Strike 7.03-7.79 m (4 of 5 flagged by my script as touching something), straight away; shockwave 4.5-4.7 m |
| D2 throw into an obstacle | not run | |
| E1 shockwave rules | PASS | Flagged rows were pin damage, airborne cases, a step-off, or my reader's distance error |
| E2-E4 box, low step, roof | UNVERIFIED | not staged this run (E2 passed in run 2) |
| F1 blocked leaving (criterion 11) | **UNVERIFIED** (third run) | 20 walks home. The Brute hopped over what was in the way and reached its spawn. Only the project's unit tests cover the blocked case |
| F2 unblocked leaving | recorded | walks home, stands there, chases again when the Character comes down |
| G1-G3 panel | PASS, with a note | Both new lines present on every row. During the reach-up wind-up the panel says "noticing", never "winding up" |
| H3 004 numbers | partial | Punch 10 and its cooldown, slash 15 and range, Run over and respawn |
| H4 frame rate | PASS | 60 fps, run alone |
| H2, H6 | not run / recorded | Run speed 10.8 m/s seen. README does not describe the leap, head or new knockback |
| H5 no sound | PASS | no audio calls |
| I2 box top | PASS for the 3 m box | Side hits; first landing 4.5-4.7 m. Lift 0.38-0.47 m against about 0.61 m: marginal (four tries 0.01-0.03 m under the band, within my reading error). No lower box surveyed: pin on a box top UNVERIFIED |
| I3, I5 | not run | |
| I4 Run over from a pin | PASS | one Run over, 100 HP, moves again |
| J1 impatient player | PASS | 25 s of mashing, no errors, HP stayed 60-100 |

No console errors in the logs I read.

## Spec readings (two ways to read it)
Judged as written in my checks R1-R18. The ones that affected results:

| Line | Readings | Applied / what the build does |
|---|---|---|
| "Noticing" (item 16) | (a) shown at the head landing; (b) shown when it notices, about 1 s later | (b). My own written line asks for the word within 0.3 s of landing, which contradicts the 1 s notice; I did not fail on it. The word stays through the wind-up |
| "Comes down where the Character stood" | settled as within about 1 m | Bad pins break it by 1-1.6 m |
| "About 4 m" push | settled as first ground touch | Good pins 4.5-4.75 m |
| Dash against the Brute | (a) never ends on the far side; (b) only never inside | (b), the spec's wording |
| Overlap (R1) | collision shapes; or visible figures | both looked at |

Still open in the v1.7 text (from the wording file), with the reading applied: (1) airborne arc is a plain arc, speed plus gravity; (2) a dash under way at take-off counts; (3) the Character's centre decides at a box edge; (4) an arc ends at a box side it meets; (5) "stops at once" allows a short stop of the stride. The measured cases did not separate these.

## Limits
- Positions come from drawn parts and the F3 panel (about every 4th frame). This round my reader lost the Brute when it left the view or counted the landing ring as a body part; I changed it to fall back to the panel. Several early script flags were such errors and are not counted.
- The open test spot used for throws was not surveyed beforehand.
- Several scripts ran side by side; old "running" markers could not be cleared (blocked by a safety check), so the ran-alone flags are unreliable. The 2-of-14 pin run and the frame-rate run were alone.
- Headless Chromium with fake pointer lock only. No sound played.
