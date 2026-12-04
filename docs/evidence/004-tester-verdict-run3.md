# 004 · Basic combat, health and the Brute · verify run 3

Branch `feat/004-combat-brute`, commit `bfc3aec` (spec v1.1), 2026-12-03. Only docs changed since run 2's commit `6a311cb` (no product code or tests), but the rows below were collected again.
Clean clone, `init.ps1` passed (20 files, 169 tests, build, smoke). Bundled headless Chromium, muted, fresh profile, faked pointer lock confirmed before clicking, one script at a time apart from one punch rerun. Mouse never trapped. Servers and browsers stopped.
Run 2's open item (a box-top landing beside a Character on the ground) now passes under v1.1 (check 28c).
Not tested: sound by ear, real mouse capture and feel in a desktop browser. The code behind the Enemy base's empty places was not read.

**Verdict changed from FAIL to PASS by a user ruling after the run.** The one open item (F1) was whether the Brute walking off a box is a shockwave landing. The user ruled it is NOT: only the end of a jump counts, so reading (b) applies. (A first answer of "yes" was corrected by the user.) The spec (v1.1) does not say this yet.
**Still open, not part of the verdict:** after stepping off, the Brute can stand inside the Character (see F1).

## F1 (resolved: not a failure). The Brute drops off a box onto the Character: no ring, no damage (item 15, criterion 9)
- Did: Character standing on the ground right beside a 3 m box, the Brute coming from the other side. Also: Character just knocked off a low platform, the Brute following.
- Happened: the Brute jumps onto the box (ring shows, no damage, correct under v1.1). It then steps off the far edge and drops to the ground 0.05 to 0.14 m (flat) from the Character: no ring, no damage, no push. The panel reads "jumping" during the drop. It ends up standing **inside the Character**, the two figures merged, and winds up its punch from there. In total 15 step-offs with the Character unhurt beforehand ended 0 to 0.7 m away with no damage (5 in one series, 10 in another). 10 more, ending 1.1 to 1.8 m away just after the Character had taken a shockwave hit, also did nothing.
- The user sees: a Brute falling onto their head from 3 m with no impact, then overlapping their own character.
- **Two readings.** (a) Any time the Brute comes down is a landing (the tester's check, written before this run, judges step-offs this way): **FAIL**, a Character within 3 m at the same height should get the ring, 10 damage and a push. (b) "On landing" in the Jump item means only the end of a jump it took, and a step off an edge is just walking: **PASS**. The spec does not say. **Ruled by the user: (b), a step-off is not a landing: PASS.**
- The overlap is a separate point: the spec says nothing about bodies overlapping, so it does not decide the verdict, but a user would likely call it a bug.
- Run 2 passed this row and did not raise it as a question.
- Evidence: `004-combat-brute-3/step-off-no-ring.png`, `box-top-ring-then-step-off.png`, `landings-beside-box.json`, `landings-on-platform.json`, `landings-after-box.txt`.

## Results
| Check | Result | Evidence |
|---|---|---|
| 1 Punch in reach | PASS | 10/10 took 10, at 1.76-1.81 m centre to centre |
| 2 Punch at 2.5 m | PASS | 6 clean tries at 2.5-2.7 m, 0 damage |
| 3 Punch cooldown, hold | PASS | quick pair 10; 0.45 s pair 20; 8 in 1 s 30; hold 10 |
| 4 Punch beside / behind | record | 0 / 0 |
| 5 Crescent and crosshair | PASS | `overview.png`, `look-and-slash.png` |
| 6 Slash damage | PASS | 15, about 40-47 m/s |
| 7 Slash range | PASS under one of two readings | the Brute walks in during the flight: clicks at 23.7-25.7 m hit when it was 18.8-20.4 m away; clicks at 26.7 m and farther did nothing. 20.4 m is beyond 20 m centre to centre, within it as crescent travel to the body. The tester's 24-30 m click band was wrong for this reason |
| 8 Slash cooldown | PASS | second click at 0.5 or 1.2 s: 15 only (6/6); at 1.65 s: two hits (3/3) |
| 9 Slash stops at obstacle | PASS | Brute behind a box took 0 (2/2) |
| 10-12 Health bar and strip | PASS | top-left, name over red bar; red part 194/258 px at 75 HP, 129/258 at 50; light strip shrinks to it within about 1 s |
| 13 Regen | PASS | starts at 15.0 s, 5 HP/s, stops at 100 |
| 14 Combat stops regen | PASS | hit while healing: next rise 15.09 s later; dealing damage while healing: 15.05 s |
| 15 Attacks into air while healing | record | healing continues (59 to 73) |
| 16-18 Run over | PASS | message 2.0 s; at start 2.0 s after 0 HP; best 25.17 kept; new Brute 57 m from start, 300 HP |
| 19 Brute look and size | PASS | purple, separate parts, head bar, 1.68 x the Character (pixels) |
| 20 Brute HP | PASS | 300, then 290; head bar shorter |
| 21-22 Straight chase | PASS | 0.76-0.79 x run speed, at most 0.01 m off line; heading within 1 degree of a moving Character |
| 23 No detour | PASS | 60/60 stayed within 0.5 m of the line |
| 24 Wind-up | PASS | 33 wind-ups, 0.50-0.61 s (median 0.55); arm raised, body turns pink-red |
| 25 Strike | PASS | -25; 2.1 s strike to strike; 1.45-1.56 s strike end to next wind-up |
| 26 Step out during wind-up | PASS | 3/3, no damage |
| 27 Jump peak | PASS | 4.18-4.19 m. Readings of 7.6 m above the ground were traced: two jumps back to back (lands on the 4 m platform, takes off again at once, panel stays "jumping"). The touchdown itself is hidden by the camera shake, so it is inferred from the second climb starting at the landing height (`double-jump-trace.json`) |
| 28a Same level, on the ground | PASS (step-offs are not landings, F1) | 11 landings at 1.6-2.2 m: -10 each; push measured on 5: 4.1-4.7 m straight away |
| 28b Same platform, raised | PASS | 2 m and 4 m platforms: -10 and a 3.2-3.8 m push (direction straight away from the Brute, 12 of 12 measured on the 4 m platform) |
| 28c Brute 3 m higher | PASS | box-top landings 1.5-3.2 m away: no damage, no push |
| 28d Brute lower | PASS | Character on a 3 m step, Brute coming down about 2.5 m lower, 1.5-1.8 m away: no damage |
| 28e Far | PASS | landings 10-70 m away: nothing |
| 28f Character in mid-air | not reached | the tester never got the feet 2 m up at a landing |
| 29 Ring and shake | PASS (step-offs are not landings, F1) | ring visible, also on a safe box-top landing; view shakes after a near landing. No far-landing shake comparison |
| 30 Gives up, returns, comes again | PASS | leaves 4.5 s after the first jump, walks to within 1.7 m of its spawn spot; chases again 0.4 s after the Character is down |
| 31 Best time unharmed | PASS | 25.17 before and after |
| 32 Defeat | PASS | gone at once, new one after 5.0 s; HP never below 0 |
| 33 Spawn spots | PASS | 400 spawns timed from the key press: none provably under 15 m (2 first readings of 14.74 and 14.96 m, taken about 50 ms late, allow up to 15.16 and 15.37 m; this sampling cannot prove either side). 284 other spawns: none in the course corner, 282 distinct spots; 6 late readings of 14.3-14.7 m are the Brute already walking. 32 sampled spots walked to (2 needed a second route). The Character was placed at 5 of 7 planned spots, including near two edges and near the course corner |
| 34-37 Del and End | PASS | gone in 47 ms, new one after 5.0 s; none in 12 s while paused; resume 0.13 s; pause survives Run over; reload clears it (4 loads, a Brute each time); mashing leaves one |
| 38 F3 panel | PASS | all fields; chasing, winding up, jumping, leaving seen |
| 39 Enemy base places, unfinished list | list PASS, code UNVERIFIED | all four are in `docs/unfinished.md`; code not read (Gemini hand-off) |
| 40 Logic tests | PASS | 169 tests pass without a browser; named tests cover each group |
| 41 Red stickman | PASS | 4 angles, no capsule |
| 42 Character height | PASS | 131 px vs 136 px capsule on `main` (-3.7%); same feet height |
| 43 Earlier features | PASS | run 6.00, jump 1.34, double 2.62-2.67, dash 18 for about 0.2 s, mouse lock all four cases, course finished (23.1-25.6 s), 60 fps while chased. One of three course replays did not finish (the tester's autopilot; the other two did). The mouse-lock script was flaky (crashed in different cases at the short load wait); every case passed with a longer wait |
| 44 README | PASS | controls and health rules listed |
| 45 Impatient user | PASS | no errors or bad values; punch still 10 |

## Spec readings (two ways to read; the one used is stated)
R1 punch direction: tested with the camera on the Brute; beside/behind recorded only. R2 straight line: heading to the Character's current spot. R3 give-up: judged on an unreachable high spot; running away on open ground did not trigger it. R4 strike spacing judged strike to strike (strike end to next wind-up is about 1.5 s, so both pass). R5 corner = platforms plus plates plus 1 m. R6 only damage dealt or taken counts. R7 after a paused Run over the old Brute vanishes (allowed). R8 the Brute lands on boxes and steps off them. R9 (v1.1) flat distance and height gap; "landing height" read as the Brute's feet height after landing, not tested separately for an edge landing; the mid-air Character case is not settled by this run. R10 whole numbers compared. Punch reach "about 1.5 m": a hit lands at 1.8 m between centres, inside it only if measured to the Brute's body.
