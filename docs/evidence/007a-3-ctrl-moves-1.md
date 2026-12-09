# 007a-3 Ctrl moves: verify round 1

**Verdict: PASS-PENDING-RULINGS** (0 FAIL, 1 INCOMPLETE after the hand checks: TC-M7B; see the end)

Branch `feat/007a-3-ctrl-moves`, commit `07b98a7` (spec v5, readings 4-18). 2026-12-09.
- Init script: PASS (install, tests, build, smoke on 4173). The build left the repo's git status unchanged.
- Evidence folder: `reports/agentic-course-project/007a-3-ctrl-moves-1/` (sw.log, tc.log, tc-r1.log, sw/, tc/, oc-summary.md).

## Totals
| Part | PASS | FAIL | INCOMPLETE |
|---|---|---|---|
| Spirit Warrior (sw, ran alone) | 51 | 0 | 3 |
| Test Character (tc, run 2, ran alone) | 52 | 0 | 2 |
| W14 / W15 lines judged by readings 17-18 | 3 | 0 | 1 |
| Unit tests G1-G4 | 4 | 0 | 0 |
| Old checks OC (frozen script, Test Character) | 114 lines PASS, 14 REPLACED, 1 INFO | 0 | 0 |

## Non-PASS lines
| Check | Result | Evidence | Note |
|---|---|---|---|
| SW-K1-real | INCOMPLETE | a headless tab never closes on Ctrl+W | By design: needs a real Chrome or Edge. The user checked it by hand in 007a-0 (ruling 14). |
| TC-K1-real | INCOMPLETE | same | same |
| SW-C2-DR | INCOMPLETE | dash peak 32.4 m/s in all 4 tries (run 10.8 m/s), 1 charge each. Distance: plain 13.67 / 13.32 m, Ctrl 13.32 / 12.77 m (means 3.3% apart). | Kit resolution: 3-10% band, and the plain tries themselves spread 2.6%. Peak speed and charge use are the same. The part already ran alone. |
| SW-C2-DO | INCOMPLETE | plain 13.67 / 13.32 m, Shift then Ctrl 12.78 / 13.29 m; peak 32.4 m/s in all tries | Same as C2-DR. |
| TC-M7B | INCOMPLETE | Brute scene: 1 counted Cmd + left click try at 1.05 m: 0 damage. The plain left click landed 1/1 (10 HP). | Fewer than 2 counted tries (rule): not enough tries. The one try took no HP. |
| TC-C2-W14 | INCOMPLETE | combo 0→0 in both orders | Reading 17 needs a punch in the "button down, Ctrl down, button up" order. The Test Character's combo line does not count blows, and this check has no Brute, so the punch cannot be seen. |

## W14 / W15 under readings 17-18
| Check | Result | Evidence |
|---|---|---|
| SW-C2-W14 (reading 17) | PASS | Ctrl down, button down, Ctrl up, button up: combo 0→0 (no punch). Button down, Ctrl down, button up, Ctrl up: combo 0→1 (punch). |
| SW-F-W15 (reading 18) | PASS | Mouse free, Ctrl + left click: lock none→CANVAS (captured), combo 0→0 (no punch). |
| TC-F-W15 (reading 18) | PASS | lock none→CANVAS, combo 0→0. |
| TC-C2-W14 | INCOMPLETE | see above |

## Test Character run 1 (not counted; re-run alone)
Run 1 ran next to the sw part and the old-check script. Its setup read `ok:false`: it started 0.41 m from a solid near z = -49.6, and the stage map showed 0 m of free ground.
- TC-C1-W FAIL: one W-alone try barely moved (0.43 m/s, heading 88° off).
- TC-C2-JR FAIL: one Ctrl run dipped to 74%.

Both point to the setup (the plain control itself was blocked), not to Ctrl. The same part ran alone from open ground (setup ok, 6.6 m clear), and both lines passed there. Run 1's log: `tc-r1.log`.

## INFO
- FIGHT: SW 245 s, 11 pages. Ctrl+left 3/3 in reach, 0 landed; plain left 2/2 landed; Cmd+left 2, 0 landed; right 2/2 landed; Ctrl+right 3/3 landed (C2-LCB, M7B, C2-RC PASS). For TC, see tc/fight.json in the evidence folder.
- G5: the 2 replaced-rule test names are gone (reading 10 allows this).
- G6: test files changed since 56bf243: tests/combat-controls.test.ts (+56) and tests/keyboard-input.test.ts (+64 −10). Names alone cannot show whether a kept earlier test's body was changed (reading 10 says "passes unchanged").
- G7: 5 names about Ctrl or Cmd with a click and about Cmd / Meta, 0 failing.
- Old checks: no frozen old check presses Ctrl or Cmd, so reading 3 outdates none of them. 0 FAIL.

## Cleanup
No chrome-headless-shell is running and no listener is left on 4501, 4502 or 4610. The repo's git status is the same before and after.

## By hand (user, 2026-12-09, own browser, build of 07b98a7 on localhost:4520)
| Check | Result | What the user saw |
|---|---|---|
| SW-K1-real, TC-K1-real | PASS | Ctrl+W kept the tab open and the game running. |
| SW-C2-DR | PASS | The dash with Ctrl held went the same as the plain dash. |
| SW-C2-DO | PASS | Shift then Ctrl dashed as usual. |
| TC-C2-W14 | PASS | Ctrl + left click did not punch; button down, then Ctrl, then button up punched the Brute (reading 17). |
| TC-M7B | INCOMPLETE | Cmd cannot be tested on this PC. |

Still open: TC-M7B only (Cmd, no Mac).
