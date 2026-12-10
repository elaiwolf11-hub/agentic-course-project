# 007c-feet-blast-walk, verify 3

**Verdict: FAIL** (2 FAIL lines, 4 INCOMPLETE)

- Repo `agentic-course-project-007c-checks`, detached HEAD a193261 (tip of `feat/007c-feet-blast-walk`). Spec v10 (W1-W33, V1-V5, N2, N3, P1-P3).
- init.ps1 OK. Building into the tester folder left the repo unchanged. The base build f8c4f33 ran first, alone.
- Parts ran 3 at a time. `moves` and `stop` were re-run alone; the results below come from the alone runs. Two extra probes ran alone: `probe-s5` and `probe-bh`.
- The kit printed 135 PASS lines. Every `<part>-errors` and `X-OK@<part>` line passed. Unit tests G1-G4 PASS: 600 tests ran, and all 516 earlier test names still pass. A test's name cannot show what the test checks.
- Evidence: `checks/agentic-course-project/007c-feet-blast-walk/.ev/` (alone runs in `.ev/alone/`, probes in `.ev/probe-*.log`).

## FAIL lines
| Check | Evidence | What the user experiences |
|---|---|---|
| L4-NO-CARRY | Strafe at 15.1 m/s, then a push with D still held: 0.756 m sideways in the alone run (0.504 m in the 3-at-once run; limit 0.5 m) | Running sideways into the beam still drifts the Character sideways during the push. |
| BH2-FREE-BRUTE | Free Brute: hit of 25 at contact. Landed 5.83 m away and got no farther than 7.52 m (P1 asks for the stop point, about the finisher's 12 m). Not `stunned` at 100 ms; within 250 ms it was `chasing` and moved 6.42 m | A Brute that is not held only slides about 7.5 m and runs straight back. |

## Lines re-judged by the v10 rulings
| Check | Kit said | v10 verdict | Why |
|---|---|---|---|
| BH1-THROW-BRUTE | INCOMPLETE (W30) | PASS | P1: the throw is measured to where the Brute stops, which is 14.14 m (the finisher's is 12 m). |
| BH1-STUN-BRUTE | FAIL (read at the landing) | PASS | P1: the stun starts at the stop. In probe-bh the held Brute stopped by about 620-640 ms and showed `stunned: yes` at the next presses: 775 to 1085 ms in rep 1 and 790 to 946 ms in rep 0. That is at least 310 ms seen; the full 0.5 s was not timed exactly. |
| BH6-ONCE-BRUTE / -NINJA | FAIL | PASS | P2: one body hit of 25. When the bodies met again, there was no second body hit, only a beam tick of 4. |
| BH4-TOUCH-BRUTE / -NINJA | INCOMPLETE | PASS | P3 / W26 A: an edge overlap of 0.05 m counts as a body hit. One hit of 25 each. |
| CL2-ENEMY-FIRST-NINJA | FAIL | PASS | P3 / W24 C: a shuriken does not end the beam. The shuriken hit at 395 ms, ki kept falling (18), and a body hit of 25 followed at 1112 ms. |
| CL2-FLASH-ON-SW-NINJA | INCOMPLETE | PASS | P3: a shuriken shows no flash, and 0 px were seen. |

## INCOMPLETE
| Check | Moment | Readings | Evidence |
|---|---|---|---|
| S5-ZERO-AIR | Ki 0, Ctrl + Space 300 ms into a jump | The kit measures by wall-clock time: the arc is 0.16 body lengths higher than a plain jump (limit 0.1) in both runs, and the ki line read 0 at the press. By game time (probe-s5, 3 plain + 3 Ctrl arcs): the Ctrl arcs' apex was 1.90 body lengths each time, reached in 33-34 frames (547-559 ms). The plain jumps reached 1.67 / 2.03 / 1.67 in 33-34 frames. Plain jumps differ from each other by 0.36, so this measure cannot resolve 0.1. No slow frame (none over 25 ms) at the Ctrl press or anywhere in the arcs. The double jump works (2.06). | `.ev/alone/stop.log`, `.ev/probe-s5.log` |
| BH7-STUNNED-BRUTE | New press while the Brute is stunned at the wall | At the new press the Character was 3.17 m up, against the wall (x -49.59), with the Brute 0.24 m away flat. The push moved 0.018 m (blocked by the wall). The aim pitch was 0, as set by the hook; the panel has no pitch line and the kit moves no mouse, so the camera pitch stayed 0. Possible readings: the flight would not run into the Brute (it is above it and blocked), so no body hit is due; or the "touching a stunned Enemy" press should hit. Same for the Ninja (2.34 m up, 0.01 m flat, push 0). | `.ev/probe-bh.log` (BH7-stunned-*) |
| BH7-NEW-PRESS-NINJA | New press from 6 m back at the stopped Ninja | Pitch 0, push heading -90 (at the Ninja). The flight line passed 1.47-1.67 m above the Ninja's feet (the Ninja's limit is 1.0 m), with a meeting at 0.50 m flat. Possible readings: the flight passes over the Ninja, so no body hit is due; or the meeting should count. Ticks of 4 only. | `.ev/body.log` |
| BH8-MASH-BRUTE | 10 taps toward a held Brute 4 m ahead | Each press carried pitch 0 and pushed at heading 90 (along the aim), climbing 12-27 degrees on the ground presses and -2 to -5 degrees in the air. Body hits came only on the presses where the bodies met (2 of 10, at 2.37 m and 1.07-1.97 m); between hits the Brute was 3-8.6 m ahead. No press gave more than one hit. The kit's W test failed (0.144 m / 0 m) because the held Brute stood 1.05-1.19 m dead ahead and W walked into its body. So it is the scene, not a stuck Character. Ruled lines are all met except "W moves it 2 m", which this scene cannot show. | `.ev/probe-bh.log` (BH8-mash, wTest) |
| CL2-ENEMY-FIRST-BRUTE / CL2-FLASH-ON-SW-BRUTE | The Brute's hit landing first | The Brute never landed first in 8 tries: the body hit always won. | `.ev/clash.log` |

## Manual
- P6-LOOK PASS: a ki-blue beam comes from the feet while firing.
- M9-LOOK PASS: the menu is bigger at 1920x1080, and the Feet beam row (25/s) is last.
- B7 (the burst frames) was not judged by eye this round. B1/B2 passed on pixel counts.
- CL1-FLASH-BRUTE now PASS (12,916 px peak, short).

## Old checks (Test Character, frozen script, port 4610)
- PASS 113, FAIL 0, SETUP 1, REPLACED 14. Summary: `old-checks/out/20261210-163525-p4610/summary.md`.
- 003-13 SETUP: the harness could not set up "route without the start plate" (reached the end: false). This is not a game verdict. It last passed on 0c0d64a (round 2).

## Not covered
- A real mouse pitch (the aim is set by a hook only).
- The exact 0.5 s length of the stun after the stop.
- Sound (only logged).
