# 008c soft light and thin outline: verify 1 (full round)

**Verdict: FAIL**

One criterion fails: criterion 6, as reading T15 settles it ("every point of the picture away from him and his line is the same as in 008b"). The soft light and the line themselves pass everything.

- Branch `feat/008c-toon-outline`, commit `8bbd21f`. Spec 008c v5.
- New checks: 575 lines PASS, 2 FAIL, 1 INCOMPLETE. The pictures pass by eye.
- Old checks on the Test Character: 113 PASS, 1 FAIL (005-D1, for the user to judge), 14 replaced, 1 info line.
- Install, tests (693 of 693), build and smoke: OK. The repo is unchanged.

| Check | Result | Evidence |
|---|---|---|
| Soft light, the sun's side brightest, on his whole body (1; T1-T4) | PASS | no jump of light from any side; his colours stay; another thing's shadow does not fall on him |
| Black line all round, no break (2; T5, T6, T14) | PASS | 28 views at 1920 x 1080, plus 1100 x 1400 and 2560 x 1080; also no break at real size |
| Line at an arm or the hair in front of him (T9) | PASS | at 92% of the places seen |
| Same thickness from 1.4 to 7 m (3; T7, T8) | PASS | about 1.7 px at his sides and 1.1 px above and below, at every distance |
| Face, hair and boots clear (4; T10) | PASS | `line/clear-*.png` |
| Line and light stay on him: walking, turning, flying, all moves, pinned, mashed keys (5; T11, T12) | PASS | every filmed picture; nothing trails him |
| Line and light after Run over, a failed first load, a new window size, leaving the window | PASS | `foes/after-runover.png`, `again/` |
| Line hidden behind an Enemy or a box (reading 6) | PASS | `hide/` |
| **The rest of the picture as in 008b: pinned by the Brute (6; T15)** | **FAIL** | see F1 |
| **The rest of the picture as in 008b: free fight with both Enemies (6; T15)** | **FAIL** | see F1 |
| The rest of the picture as in 008b: every other scene, also Enemies and shurikens that come later or come back (6) | PASS | no changed point beyond the test browser's own noise |
| Without the switch; Test Character with and without it (7; T13) | PASS | every picture as in 008b, panels too |
| Same play with the switch (8) | PASS as shown by the F3 panel, INCOMPLETE beyond that | see I1 |
| Loading rules of 008b (8) | PASS | slow, failed, stalled and damaged loads; the 20 s setting |
| Model file byte for byte (9) | PASS | 993,292 bytes, also in the build |

## F1. Single points on the Brute differ from 008b
- **What I did:** played the same fight in 008b and in 008c, both with `?model=rodin`, same inputs, and compared the pictures at the same moment.
- **Expected:** every point away from him and his line is the same (T15).
- **What happened:** after the Brute's strike, one or two points at the Brute's legs have a different shade, by 16 to 23 of 255. They are in 2 of 30 pictures with the pin and in 1 of 100 in the free fight. Every repeat gave the same points.
- **What the user would see:** nothing. It is one point of the picture for a moment, with no line and no new light on the Brute.
- **What goes with it:** from the strike on, the Brute's arms and legs stand up to about 0.01 mm away from where they stand in 008b.
- **It belongs to the new look:** without the switch there is no difference. 008b against itself, and 008c against itself, show none either.
- **Scale:** in 008b, starting the same scene one game step later already moves them by about 0.2 mm.
- **If the user accepts a difference this small,** T15 needs that allowance written into the spec. Nothing else in this round fails the new checks.

## I1. "The game plays exactly the same" (INCOMPLETE)
- **Moment:** from the Brute's strike on, in a fight with `?model=rodin`.
- **Reading A:** the same hits, damage and positions as the game shows them. Then it passes: every value on the F3 panel is equal on every step, and the edge of each reach is the same.
- **Reading B:** the same to the last digit, also how the Enemies' bodies stand. Then it fails, because of the 0.01 mm in F1.

## Old check 005-D1 (strike throws): the user decides
- **What failed:** one throw in the run was too short: 5.92 m, where 6.4 to 9.6 m is asked. The other clean throws were about 7.8 m.
- **Repeats on this commit:** 7 of 9 runs pass, 2 fail (5.92 m and 5.81 m). It is flaky.
- **Where the short throws went:** one started beside the pillar at (10, 8) and was turned aside there. The other ended against the box at (0, -12). The script leaves out throws that hit something, but did not recognise these two.
- **Last passed on:** `abf8065` (008b): yesterday's full run and 6 of 6 today.
- **My reading of the evidence:** it looks like the script, not 008c. These runs use the Test Character, who has no new look. Six clean runs on 008b do not prove that 008b can never do it.

## How the pictures were compared
- A difference of 1 of 255 is left out. I first allowed none. Then 008b against itself also showed such a point, so that is the test browser's noise. This was changed during the round, and the four affected parts were run again. F1 fails with either limit.
- The 4 points right around him are left out, because the line is there.

## Two-way spec lines
- "Plays exactly the same" (behaviour 3) and "the same positions" (criterion 8): see I1.

## Not covered
- Frame rate (reading 11) and a real graphics card, where the line can look a little different.
- A change of his ground shadow within 4 points of his soles.
- The real mouse lock and fullscreen (faked), and sound (never played).
- "One shared piece" and "one named place in the code": not visible to a player.
- What the 10 new tests of the repo check: I know only their names.

## Evidence
- `checks/agentic-course-project/008c-toon-outline/.ev/` (pictures and logs), `.ev-rerun/` (repeats), `.ev-control/` (008b against itself), `.ev-first/` (first run of the four repeated parts).
- F1: `.ev-rerun/pin2/pin-36-008b.png` and `pin-36-judged.png`, point (997, 573).
- Old checks: `checks/agentic-course-project/old-checks/out/20261214-120234-p4610/`. Repeats: `20261214-122513-p4611`, `20261214-122658-p4612` and `work/008c-old-d1/`.
