# 007a-4 debug hooks: verify run 2

**Verdict: PASS** (0 FAIL, 0 INCOMPLETE, checked against spec v4 Wording and Verify rulings)

- Branch `feat/007a-4-debug-hooks`, commit `78b8422`. Spec v4. 2026-12-09.
- init.ps1: OK (install, tests, build, smoke test). The tester build left the repo unchanged.
- Evidence: `checks/agentic-course-project/007a-4-debug-hooks/.ev/` (round 1 evidence moved to `.ev-old-run1/`). No sound played; no page errors, console errors or audio attempts. Nothing left running (0 headless Chromium after the round).

## Kit lines that read FAIL/INCOMPLETE and how they were settled
| Check | Kit line | Settled as | Evidence |
|---|---|---|---|
| A2-SKY | FAIL (27% sky up) | PASS by Verify ruling 1 | same view as round 1: up 27.4%, level 12.7%, separation 192 |
| H2-N | FAIL (comparison) | PASS by Verify ruling 2 | held Ninja: blows 8,8,8,8,16, combo 1-5, stunned, stays put, state `held` |
| H3-N | INCOMPLETE (comparison) | PASS by Verify ruling 2 | held Ninja knocked 6 m for 12 damage, lands, held again |
| C5-KEEP | FAIL | PASS (probe, known kit fault: panel read in the same frame as the call) | probe with 0.2 s wait: moved to the spot, combo 2 → 2, dash charges 1 → 1 (`.ev/probe.log`) |
| X-PE | FAIL ("HP changed") | PASS (probe, known kit fault: the Character's own HP refilling) | at full HP: all calls refused with a reason, HP 100 → 100, nothing changed (`.ev/probe2.log`) |

## Results
| Check | Result | Evidence |
|---|---|---|
| N1-SW, N1-TC, U1, K1 | PASS | no hooks or debug lines without `?debug=1`; nothing new on screen with it (`.ev/flags/U1-*.png`) |
| P1-SW, P1-TC, T-P1, P2, P3 | PASS | last 3 lines `debug hooks: on`, `Brute held: …`, `Ninja held: …` in order |
| C1-C5 (all), T-C1 | PASS | `.ev/place/results.json`; C5-KEEP via probe above |
| A1, A3, A4, A5, T-A1 | PASS | `.ev/aim/` |
| A2-SKY | PASS (ruling) | above |
| E1-B, E1-N, T-E1, E2-E7, E3-ONE-B/N, E-FACE | PASS | full HP, on the ground, centre distance 3.99 m for d=4; one erase leaves none; placed Brute faces the Character (`.ev/enemy/E-FACE-brute-front.png`) |
| H1-B, H1-N, T-H1 | PASS | 12 s held, 0 m moved, no HP loss, state `held` (round-1 H1-N `hiding` label is fixed) |
| H2-B, H3-B, H4-B, H4-N, H5-B, H5-N, H6, H7-HEAD | PASS | `.ev/hold/results.json` |
| H2-N, H3-N | PASS (ruling) | above |
| X-PC, X-AIM, X-HOLD, X-OK | PASS | X-OK: 406 working calls, each exactly `{ok:true}` |
| X-PE | PASS (probe) | above |
| G1, G3, G4 | PASS | Vitest 476/476, no timeouts, all 441 base names pass, no browser |
| G2 | PASS | 16 placing tests plus holding and argument groups (names only: they cannot show what a test checks) |

## Wording lines (INFO)
All W1-W16 INFO lines match the v4 Wording rulings (W3: centre to centre, 3.99 m at d=4).

## Old checks (frozen script, Test Character)
Run `old-checks/out/20261209-151722-p4610/`: PASS 114, FAIL 0, SETUP 0, REPLACED 14, INFO 1. The round-1 unit-line timeout is gone.
