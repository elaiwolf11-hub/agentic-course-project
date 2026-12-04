**FAIL**: 005-brute-feel, verify run 2 (2026-12-03). Branch `feat/005-brute-feel`, commit `571c9ce`, spec v1.2.

Run 1's main defect is fixed: on flat ground the leaping Brute now ends up on top of the Character and pins it. One serious new problem stops a PASS: the Character can get stuck in mid-air (soft lock). Two pin observations are listed separately, and the blocked-leaving case is still not shown.

## Failures

| # | Check | What I did | Expected | Happened | Evidence | What the user experiences |
|---|---|---|---|---|---|---|
| 1 | Head / solid bodies: Character stuck in mid-air (criteria 1, 9) | Jumped at a standing Brute and came down on the edge of its head, then tried everything | The Character stands on the head or slides off and falls | The Character hangs motionless about 2.1-2.5 m up, against the side of the head, "on ground: no". Most hangs end within a few seconds when the Brute moves. When the Brute gives up it stands still in "leaving" and the hang is permanent: unchanged after more than 40 s of jump, double jump, dash, WASD, punch and slash. Only the Delete test key freed it. HP healed back to 100 | `005-brute-feel-2/hang-in-air-9s.png`, `hang-in-air-40s.png`. 4 hangs in 18 aimed jumps; 1 permanent after 6 hangs in a second run; also seen once by chance in another check | **Soft lock.** I am frozen in the air, no key does anything, the Brute never moves again. I have to reload |

## Needs a decision: no pin on the 3 m box top
Stood still on the 3 m box top and let the Brute leap up from the ground: no pin in any such leap (7 of 7 traced, plus an earlier run). The Brute hits the Character's side, 10 damage and push at once, "pinned" stays "no", and it lands on the box. Evidence: `005-brute-feel-2/box-top-leap-no-pin.png`.

The spec can be read two ways:
- **A:** the builder's call says the pin applies "on the ground or on a box top", so this is a FAIL.
- **B:** a leap peaks about 4.5 m above take-off, but a Character on a 3 m top reaches 3 + 1.8 = 4.8 m. The Brute cannot come down on top of it, so only a side hit is possible. Then this is expected.

A box low enough for the arc to clear the Character's head was not tried: UNVERIFIED. One leap that started from another box top did pin.

## Seen once, not reproduced
On flat ground, 1 leap in about 150 did not pin a Character that stood still (side hit, 10 damage and push, Brute about 2.2 m short). It happened while two other scripts were running. 135 later leaps all pinned. Not counted against the build.

## Marginal (reported, not the reason for the FAIL)
**Where the Brute comes down after a ground pin** (item 9: "comes down where the Character stood"). Frame by frame, its feet reached the ground 1.15-1.29 m from the spot (6 leaps). Over about 135 more leaps the panel read 0.24-2.22 m, mostly 1.0-1.45 m; the panel lags while the Brute is moving, so those are rougher. It then walks on. My written limit was 1.15 m. The spec gives no number, so two readings: (a) "about 1 m, as for leap accuracy": slightly over; (b) "beside the spot is fine": passes. Run 1 measured 0.1-1.04 m.

## Not shown
**F1 blocked leaving Brute (criterion 11): UNVERIFIED again.** 10 ordinary tries: never blocked. 6 tries meant to force it failed at the set-up (the Brute interrupted the climb). Only the project's unit tests cover it. This is a limit of my testing. Failure 1 does show a Brute standing in "leaving" for good, but that comes from the stuck Character, not from an obstacle.

## Checks
| Check | Result | Evidence |
|---|---|---|
| Install, tests, build, smoke | PASS | 231/231 tests, 27 files; `npm-test-build.txt` |
| A1 never inside each other, 6 spots | PASS | closest ground distance 1.04-1.05 m everywhere; dashes slide round to the far side |
| A2 step-off onto the Character | PASS | 3 real cases: rests on the head, slides off, no damage, no pin; `step-off.png` |
| B1 cooldown | PASS | 8.28-8.58 s; longer only while the Character was near 5 m |
| B2 crouch and take-off | PASS | crouch 0.27-0.30 s, from about 15 m |
| B3 no leap inside 5 m | PASS | none |
| B4/B5 arc and accuracy, flat ground | PASS | peak 4.48-4.51 m, at most 0.28 m off the line |
| B6 sideways dodge | PASS | 5 of 5, lands 0.16-0.33 m from the old spot |
| B7 pin on flat ground | PASS (fixed; one unreproduced miss) | Brute feet 1.83-1.87 m, centred over the Character, held 0.13-0.22 s, one 10 HP hit; `ground-pin.png`. Movement, jump and punch did nothing during the pin. The feet touch about the top of a standing head while the Character is drawn squashed; no clear gap or merge seen |
| B8 leap shockwave | PASS | -10 and push, ring |
| B9 re-check during crouch | UNVERIFIED | crouch too short to beat |
| B10 Character in the air | PASS | no pin; lands 0.33-0.95 m from where the Character comes down |
| B11 leap down from a box | PASS | peak about 4.5 m above the 3 m top |
| B12 no clear arc | PASS / part UNVERIFIED | no leap at the highest platform (3 tries); blocked arc under 4 m not staged |
| C1 head and reach-up punch | PASS (see failure 1) | no damage or bounce on landing; notice about 0.98 s; wind-up 0.57-0.60 s; throw 12.03-12.05 m, same lift as a strike, away from the Brute (3 throws) |
| C2 jump off during wind-up | PASS | 3 tries, no damage |
| C3 attacks from the head | PASS, with a risk | punch 10; slash 15 only with the aim slightly up, 0 at five downward aims |
| C4 riding | recorded | Brute stands still while stood on |
| C5 earlier wind-up misses a rider | PASS | 3 tries, no damage |
| C6 no leap with a rider | PASS | none |
| D1 strike knockback | PASS | 7.81-7.83 m, straight away |
| D1 shockwave push | recorded | about 4.5-4.7 m. After a pin the push has **no lift** (the Character slides on the ground); an ordinary leap shockwave lifted it about 0.8 m |
| D2 throw into an obstacle | PASS | stops, HP loss 25 only |
| E1 shockwave rules over logged landings | PASS | flagged rows I traced were slide-offs after a pin or walking, not landings |
| E2 box between | PASS | 7 landings 2.5-3.0 m away behind the box corner: no damage or push |
| E3 low step, E4 roof | UNVERIFIED | no such spot found |
| F1 blocked leaving | **UNVERIFIED** | above |
| F2 unblocked leaving | recorded | leaves, no leap |
| G1-G3 panel | PASS | "leaping", "noticing", Brute feet height, "pinned" only during pins |
| H1 logic tests | PASS | none skipped |
| H2 001/002 numbers | PASS, partial | run 6.00 body lengths/s, jumps 1.34 / 2.68, dash 18. Camera and Test Course not re-run |
| H3 004 numbers | partial | punch 10, strike 25, slash 15, Run over |
| H4 frame rate | PASS | 60 fps, worst 17 ms, run alone |
| H5 no sound | PASS | no audio calls |
| H6 README | recorded | does not describe the leap, head or new knockback |
| I2 pin on a box top | needs a decision | 3 m top: no pin (two readings above); lower box UNVERIFIED |
| I3 Delete mid-leap / on head | PASS | no damage |
| I4 Run over from a pin | PASS | one Run over, 100 HP, moves again |
| I5 cooldown across leaving | UNVERIFIED | not set up |
| J1 impatient player | PASS, weak | 20 s of mashing, no errors |

No console errors in any run.

## Spec readings (two ways to read it)
| # | Judged reading, and what the build does |
|---|---|
| R1 overlap | Figures must not visibly pass through each other: none seen |
| R2 / R3 | Leap is ready on a new Brute; the "about 1 s" ends at crouch start |
| R4 5-8 m | Criterion 3 says 8-15 m, item 4 says 5-15 m; the build leaps from 5-8 m too |
| R5 / R6 | Touchdown = first contact; the 10 HP comes as the pin ends |
| R7 8 m | To first landing |
| R8 12 m | (a) distance: 12.05 m. (b) "harder": about 1.54 times a strike's distance |
| R9 "noticing" | Shows from about 1 s after landing, not at the landing |
| R10 / R11 | No panel word needed for standing; item 12 says the Character rides, the user later said the Brute stands, and it stands |
| R12 step-off | Only the no-overlap and no-damage rules judged |
| R13 airborne target | Where the Character comes down; matches |
| R14 / R15 | Up to 17.25 m allowed; 004 shockwave bands |
| Push after a pin | Item 9 says "the same push", criterion 6 says "pushed clear". After a pin the push has no lift (a normal shockwave lifts about 0.8 m). Passes under "pushed clear", not under "same push" |
| "Pinned under it" | Visibly under the body: now met on flat ground |

## Limits
- Positions come from the F3 panel (about every 4th frame) and drawn parts. The drawn-part reader gave false overlaps and heights during pins and leaps this run; those were judged from the panel and screenshots.
- Two bugs in my own scripts caused repeated key presses in the airborne and pin-mashing parts; the results used above are from before any extra press could matter.
- Fake pointer lock, headless Chromium only.
