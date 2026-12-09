# 007b-ki-and-supers: verify round 2

**Verdict: PASS** (0 FAIL, 0 INCOMPLETE)

- Branch `feat/007b-ki-supers`, commit `1a20c65`. Spec v9 (checks written for v7; B2-WALL and B2-GROUND ruled PASS by reading 17).
- Init script: PASS (install, tests, build, smoke test). Build into the tester folder left the repo's git status unchanged.
- 007b browser checks: 152 PASS, 0 FAIL, no crash lines (parts hud, hook, tc, charge, melee, pin, blast, wave, runover, block). Unit (Vitest): G1-G4 PASS (516 tests pass, all 476 earlier test names still pass, none skipped). G2 finds tests by name only; names cannot show what a test checks.
- Old checks (frozen script, Test Character, `?character=test`): PASS 114, FAIL 0, SETUP 0, REPLACED 14. Run `old-checks/out/20261209-205923-p4610/`.
- Parts ran two at a time next to the old-check script (3 scripts at most). No timing check failed, so no re-runs were needed. Nothing left running.

| Check | Result | Evidence | What the user experiences |
|---|---|---|---|
| S2-PLACE (W7: whole menu above the hint line's top) | PASS | Menu bottom 635 px, hint box top 643 px (1280x720, mouse not captured, hint on 3 lines). `.ev/hud/S2-menu.png` | — (round 1 FAIL fixed) |
| B2-WALL, B2-GROUND | PASS (reading 17, user ruling) | Shots in `.ev/blast/B2-*.png` taken as in round 1 | — |
| H2-LOOK, S2-LOOK, B1-FLIGHT-LOOK, W1-LOOK, R12-BLAST (manual) | PASS | Ki bar readable; menu matches reading 11; small glowing blue ball in flight; cyan beam along the aim; during `Run over` the ball stays put, `(new Run)` shots show no ball | — |
| All other 007b lines (hud, hook, tc, charge, block, melee, pin, blast, wave, runover, X-OK) | PASS | `checks/.../007b-ki-and-supers/.ev/<part>.log` | — |
| G1-G4 (unit) | PASS | `.ev/unit.log` | — |
| Old checks 001-005 | PASS | `old-checks/out/20261209-205923-p4610/summary.md` | — |

## Spec lines that can be read two ways
- W7: menu bottom vs the hint box top or the first text line top. The menu (635 px) is above both (643 px box, ~650 px text), so both readings PASS.
