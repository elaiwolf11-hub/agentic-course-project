**FAIL**: 005-brute-feel, verify run 1 (2026-12-03). Branch `feat/005-brute-feel`, commit `cd46f41`, spec v1.2.

Two things stand between this build and a PASS:
1. **Observed defect:** in a leap onto a standing Character, the Brute never gets on top of it (criterion 6, item 9). It stops in the air beside the Character.
2. **Not shown working:** the blocked leaving Brute (criterion 11) never happened in 16 tries. Only the project's own unit tests cover it. This is a limit of my testing, not an observed defect.

Everything else I could judge passed. Some edge cases are unverified (see the table).

## The failure

| Check | What I did | Expected | Happened | Evidence | What the user experiences |
|---|---|---|---|---|---|
| B7 pin pose | Stood still on open ground and let the Brute leap at me, over 15 times; viewed it from behind and from the side | The Brute comes down on the Character, which is pinned under it and pressed down by its weight | During "pinned: yes" the Brute is frozen in "leaping" with its feet 0.99-1.24 m above the ground, 0.98-1.11 m flat to one side. That flat gap is about the closest the two bodies ever get on the ground (1.04-1.05 m), so the Brute's body is not over the Character. The Character takes the squashed pose with empty space above it | `005-brute-feel-1/pin-side-views.png`, `pin-behind-view.png` | The Brute stops in mid-air next to me and I squash by myself; it does not land on me |

**Two ways to read "pinned under it" (item 9).** (a) Visibly under the body: the build fails. This is the reading I judged, because the spec also says "pressed down under the weight". (b) Only the effect (held still, damaged, pushed): the build passes. Still for 0.15-0.22 s, one 10 HP hit, a push, "pinned" shown only then, and the Brute then reaches the ground 0.1-1.04 m from where the Character stood. If the user means (b), only item 2 above remains.

## Checks

| Check | Result | Evidence |
|---|---|---|
| Install, tests, build, smoke (init script) | PASS | 229/229 tests, 27 files; `005-brute-feel-1/npm-test-build.txt` |
| A1 never inside each other, 6 spots | PASS | closest ground contact 1.04-1.05 m at every spot, walking in, being walked into, dashing in; dashes slide round the side |
| A2 step-off onto the Character | PASS | 2 real cases: rests on the head, slides off sideways, no damage, no pin; `step-off.png`. Ground reached about 0.55-0.75 s after first contact (spec says about 0.5 s; recorded, R12) |
| B1 cooldown | PASS | 8.30-8.50 s when in range the whole time; 9.30 and 9.52 s only when the Character was inside 5 m or the Brute was mid-jump |
| B2 crouch and take-off | PASS | crouch 0.27-0.32 s, starts within 0.05 s of coming in range, take-off at 14.5-15.0 m; drawn height 1.92 m crouched, 2.50 m walking |
| B3 no leap inside 5 m | PASS | about 18 s per run ready and inside 5 m, 2 runs: no leap |
| B4/B5 arc and accuracy | PASS | peak 4.49-4.51 m; at most 0.12 m off the line when the Character stands still; touches down 0.71-1.12 m from the take-off spot (limit 1.15; many are 1.0-1.1) |
| B6 sideways dodge | PASS | 4 of 4: lands 0.17-0.34 m from the old spot, about 12 m from the Character |
| B7 pin effect | PASS (pose: FAIL above) | with movement, jump and punch pressed during the pin: Character did not move, Brute HP unchanged |
| B8 leap shockwave | PASS | -10 and a push at 1.1-2.95 m; ring shows |
| B9 re-check during crouch | UNVERIFIED | a 0.3 s crouch could not be beaten by a dash from 15 m |
| B10 Character in the air | PASS | lands 0.48-0.81 m from where it comes down; no pin when airborne at touchdown |
| B11 leap down from a box | PASS | one leap from a 3 m top, peak 4.5 m above the top |
| B12 no clear arc | PASS / part UNVERIFIED | no leap at a Character on the highest platform (15 runs); a blocked arc under 4 m was not staged by hand (unit tests cover it) |
| C1 head and reach-up punch | PASS | landing: no damage, bounce ≤ 0.19 m; notice 0.97-1.00 s; wind-up 0.55-0.58 s (glow, `reachup-windup.png`); 25 HP; throw 12.04-12.05 m; lift about 1.22 m |
| C2 jump off during wind-up | PASS (1 case) | no damage |
| C3 attacks from the head | PASS, with a risk | punch 10. Slash did 15 only with the aim slightly up; 0 at five downward aims |
| C4 riding | recorded | Brute stood still while ridden (moved ≤ 0.25 m). Not tried on a leaving Brute |
| C5 earlier wind-up misses a rider | UNVERIFIED | not set up |
| C6 no leap with a rider | PASS | none seen |
| D1 strike knockback | PASS | 4 clean strikes: 7.79-7.84 m, straight away, lift 1.2-1.3 m against 0.63 m for the shockwave |
| D1 shockwave push unchanged | PASS (recorded) | 4.40-4.58 m to touchdown, 4.66-4.73 m to rest. My written band for rest was 3.4-4.6 m; 004 passed with 4.1-4.7 m, so I count it unchanged |
| D2 throw into a wall | PASS | one strike stopped at the Stage wall at 5.3 m; HP loss 25 only |
| E1 shockwave rules over all landings | PASS | flagged rows I traced were the second drop after a pin, or damage logged a frame early |
| E2 box between | PASS | 4 landings 2.2-3.0 m away with the 3 m box corner between: no damage, no push, ring shows (`box-blocks-ring.png`); open-line landings took 10 |
| E3 low step, E4 roof | UNVERIFIED | I found no step under 1 m and no roof spot |
| F1 blocked leaving Brute | **UNVERIFIED** | 16 runs, never blocked |
| F2 unblocked leaving | recorded | leaves and does not leap |
| G1-G3 panel | PASS | "leaping", "noticing", Brute feet height (units agree, peak matches), "pinned" only during pins |
| H1 logic tests | PASS | tests cover overlap, leap, box line, head, knockback, leaving; none skipped |
| H2 001/002 numbers | PASS, partial | run 6.00, jump 1.34, double 2.68 body lengths, dash 18. Camera and Test Course not re-run |
| H3 004 numbers | partial | punch 10, strike 25, slash 15, Run over. Other 004 parts not re-run |
| H4 frame rate | PASS | 60 fps, worst frame 17 ms, run alone |
| H5 no sound | PASS | no audio calls |
| H6 README | recorded | README does not describe the leap, the head or the knockback |
| I2 pin on a box top | UNVERIFIED | not reached |
| I3 Delete mid-leap and while on the head | PASS | no damage, normal landing |
| I4 Run over from a pin | PASS | one Run over, 100 HP after, not stuck pinned |
| I5 cooldown across leaving | UNVERIFIED | not set up |
| J1 impatient player | PASS, weak | 20 s of mashing: no errors, HP sane; the bodies never met during it. Head re-hopping not run |

No console errors in any run that finished.

## Spec readings (two ways to read it)
| # | Reading judged, and what the build does |
|---|---|
| R1 overlap | Figures must not visibly pass through each other. None seen |
| R2 leap ready on a new Brute | Yes, and the build does that |
| R3 "leaps within about 1 s" | The 1 s ends at crouch start |
| R4 5-8 m | Criterion 3 says 8-15 m, item 4 says 5-15 m. The build leaps from 5-8 m too |
| R5 touchdown | First time the feet stop falling |
| R6 pin and damage | The 10 HP comes as the pin ends, 0.15-0.23 s after touchdown |
| R7 8 m | To first landing; here equal to rest |
| R8 reach-up 12 m | (a) distance: 12.05 m to landing and rest. (b) "harder": 1.54 times the strike's distance. Direction not judged: every landing was almost on the Brute's centre |
| R9 "noticing" | The panel shows "noticing" from about 0.98 s after the head landing until the punch, through the wind-up. It does not show at the landing itself. My check had said "within 0.3 s of the head landing"; under that reading the build does not do it. I did not count it, since the spec only asks that the panel show "noticing" |
| R10 leaving "stands" | No panel word needed. Not observed |
| R11 riding | Item 12 says the Character rides a walking or hopping Brute; the user's later reading says the Brute stands. The build stood |
| R12 step-off | Only the no-overlap rule judged; timing recorded |
| R13 airborne target | Where the Character comes down. The build matches |
| R14 upper range | Up to 17.25 m allowed; all take-offs ≤ 15 m |
| R15 shockwave reach | 004 bands; a box top ≥ 1.15 m blocks |

## Limits
- Positions come from the F3 panel (updates about every 4th frame) and from drawn parts. I had to fix my own part reader for this build. Horizontal overlap and the pin numbers are judged from the panel.
- Pointer lock was faked; headless Chromium only; no real mouse feel.
