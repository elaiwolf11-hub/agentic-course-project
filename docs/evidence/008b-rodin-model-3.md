# 008b Rodin model: verify 3 (full round)

**Verdict: PASS**

- Branch `feat/008b-rodin-model`, commit `abf8065`. Specs: 008b v7, and 005 v1.11 (the stuck Brute).
- 650 check lines PASS, 0 FAIL, 0 INCOMPLETE. The pictures also pass by eye.
- Old checks on the Test Character: 114 PASS, 0 FAIL (14 replaced by later specs, 1 info line).
- Install, tests (683 of 683), build and smoke: OK. The repo is unchanged.

| Check | Result | Evidence |
|---|---|---|
| Model file: one `.glb`, the same one in the build | PASS | 993 KB |
| The model replaces the stickman: size, facing, shadow, turning, flight tilt, squash (criteria 1-3) | PASS | 137 lines; pictures from eight sides show the face where the visor points |
| Without the switch nothing changes; Test Character unchanged (4) | PASS | 108 lines against the 007d game |
| Same hits, damage and positions with the switch (5) | PASS | equal on every step, also at the edge of each reach |
| Address options, read once | PASS | 18 lines |
| Loading sign (6, V1-V3) | PASS | from page open to the first picture with no empty page, also with the game's script 4 s late |
| Load fails, then works (7) | PASS | 12 kinds of failure; the message and the stickman never showed |
| Load always fails (8) | PASS | 4 tries, the message, the button, one line in the console; the button works once the file is back |
| Damaged texture decoder (V18) | PASS | the message came after 94 s, within the ruling |
| Download stops (9) | PASS | each try ended 20.0 to 20.3 s after the last progress; all four stalled: message after 95 s |
| Slow download that keeps moving (9, V9) | PASS | 65 s, and 92 s with a late server answer: never cut off |
| The 20 s is one named setting | PASS | set to 6 s in a copy, tries ended after 6.0 s |
| Test Character with the switch (V11) | PASS | starts at once, no sign, no download, file missing |
| Brute above the Character (005 v1.10, v1.11) | PASS | see below |
| Old check 005-G1 | PASS | winding up, chasing and leaping all seen |
| Old check 005-D1 | PASS | clean throws of about 7.8 m |

## The stuck Brute
- 21 staged scenes: boxes and platforms from 2 to 12 m, from several sides, standing and stepping, with the Test Character and with the model.
- In 20 scenes it came down beside him in about 1 s, with no hop, ring or pin, and wound up. In 19 its strike took 25 HP, always from the ground. In the scene where he keeps stepping sideways, he slipped out of the strike.
- In the last scene he was kept right under it by force. It gave up after 4.0 s and left.
- The build before the fix (`5463219`) failed 17 of these 21 scenes when the checks were written (not run again now), so they can catch the bug.

## Good to know
- **Not seen in a free fight:** in this round's old-check fights the Brute never ended up above him. The fix is proven by the staged scenes.
- **Two-way spec lines:** no new ones. V1 to V19 were checked as the specs now settle them.
- **Checks made stricter for V2 and V3:** the earlier build, `86228f7`, fails the new sign checks. This one passes.

## Not covered
- A real slow connection, the public game's server, and frame rate with the model on a real computer.
- Unpacking that itself takes more than 20 s (V8).
- The real mouse lock and fullscreen (faked), window sizes other than 1280 x 720, and sound (never played).
- V17 when the Brute's way home is blocked: the spec knows no such spot.
- Whether the model looks good enough: the user's eye.

## Judged by eye
Pictures are in `checks/agentic-course-project/008b-rodin-model/.ev/`.

| What | Result | What a player sees | Pictures |
|---|---|---|---|
| Face | PASS | face and chest point where the visor points, from all eight sides | `look/face-cam*.png` |
| Look | PASS | one whole fighter in full colour, nothing floating or see-through | `look/look-stand-back.png`, `address/address-plain.png` |
| Shadow | PASS | a shadow in his own shape, also in flight and pinned | `look/look-flight-*.png`, `pin/pin-18.png` |
| Flight | PASS | head first, face down, like the stickman | `look/look-flight-*.png` |
| Launches (W13) | PASS | they leave from the same point as the stickman's, in front of his chest; his hands are held out to the sides, as ruled | `look/look-kiblast-5.png`, `look/look-wave-5.png` |
| Loading sign and message | PASS | readable, in the middle of a plain dark page; the button looks like a button | `sign/sign.png`, `fail/message-*.png`, `stall/stall-message.png` |

## Evidence
- Results of each part: the same `.ev/` folder, one `.log` and one folder per part.
- Old checks: `checks/agentic-course-project/old-checks/out/20261213-153832-p4610/` (`summary.md`; fights in `005-fight-rows.json`).
- Brute strikes: just before each hit its feet were 0.01 to 0.05 m above the ground (`.ev/above/above-rows.json`).
- The repo has 53 more tests than the earlier 630. Their names cannot show what they check.
