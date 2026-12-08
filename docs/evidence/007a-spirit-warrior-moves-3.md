# 007a-spirit-warrior-moves — verify round 2 (full run), report 3

**Verdict: PASS-PENDING-RULINGS.** Every 007a check that is not delayed passes. The old checks show no game FAIL. One open item: the five old unit-test lines (001-27, 002-23, 003-33, 004-40, 005-H1) failed once and passed on the re-run. I could not confirm them either way, so they are INCOMPLETE (details below).

- Code: branch `feat/007a-spirit-warrior-moves`, HEAD `860a3ac`. Spec v4.
- Date 2026-12-08.
- **Fresh clone.** Everything ran in a fresh `git clone` at `860a3ac` in `agents/tester/work/r3-repo`: install, tests, build, smoke, the 007a build and the old-check script (`--repo`).
  - Why: the user's dev server on port 4300 runs from the repo folder. In round 2, `npm ci` there hit EPERM and had already removed most of `node_modules`. I did not touch the repo checkout and did not switch its branch.

## Install, tests, build, smoke (init script in the clone)
PASS: `npm ci`, 407/407 tests, `tsc` and the build, and the smoke test on 4173 (`id="app"`, `id="fps"`). Log: `reports/agentic-course-project/init-007a-r3.log`.

## 007a checks (evidence: `checks/agentic-course-project/007a-spirit-warrior-moves/.ev/`)
| Check | Result | Evidence |
|---|---|---|
| P1, P2, P3, G1-panel, P-errors | PASS | combo line last before the knocked lines in all 8 dumps. Knocked lines show only while that Enemy is on the Stage. 0 diffs against the pre-007a lines |
| A1 | PASS | six clicks gave the sequence 1,2,3,4,5,1 |
| A3a / A3b | PASS | after blow 5: 1 / 0 → 1 (W2, W12) |
| A2 | PASS | 1,2,0,1; the combo line went to 0 784 ms after blow 2 |
| A4 | PASS | 4 clicks in 167 ms gave a highest blow of 2 |
| C5-free | PASS | 3 → 0 → 1 |
| C6-free | PASS | 2nd right click 583 ms after the 1st; the chain went on |
| J4, A-errors | PASS | values 0-5 only, the Character still moves afterwards (4.68 m), no error |
| J2 (W4) | INFO | holding the button 2 s threw 1 blow |
| C1-brute | PASS | 12 damage; pushes 5.76 / 5.11 / 4.96 m straight away; `knocked: yes` for 367-384 ms, then `no` with the feet at 0.01 m; no drift |
| C4-brute | PASS | finisher pushes 11.01 / 10.86 m against 4.96-5.76 m alone (ratio 2.15, W6); 20 against 12 damage |
| C5-brute | PASS | 2/2: `0` right after the finisher, then `1` on the next click |
| C8-brute | PASS | states while knocked are only `jumping` then `chasing` |
| errors-brute | PASS | no uncaught error |
| D1 box, D2 Pillar, D3 wall | PASS | the Brute was never inside a solid, never on top of one and never off the Stage |
| E1 no slash, M1 near/far | PASS | 5 right clicks at 2.75-4.94 m took 0 HP each. `E-near-*`, `E-far-*` show no crescent |
| F1 | PASS | ground jump: Spirit Warrior 3.89 m against Test Character 2.41 m (+1.48, W9) |
| F2 | PASS | air rise 3.85 against 2.38 m; double jump 7.70 against 4.75 m |
| F3, F5a, F-errors | PASS | no third jump; farthest x 49.61 / 49.59, never off the Stage |
| F7 | INFO | running jump peak 3.89 m against 2.45 m |
| G4 | PASS | Test Character jump 2.41 / 4.75 m, before 007 2.41 / 4.79 m |
| G1, G2, G5, G-errors | PASS | Test Character: combo always 0, punches take 10, slashes take 15 at 4.92 / 5.02 m |
| J3 | PASS | 2 knock-aways in 2.6 s (limit 6); combo stayed 0 |
| U1-U5 | PASS | 407/407 with no browser; 19 combo tests, 48 knock-away tests, 59 jump tests |

Timing checks (A1-A4, C5-free, C6-free) all passed, so none needed a lone re-run.

## Delayed (spec v4: not run, or run but not counted)
- **Not run:** the Ninja side of criteria 1, 3 and 5 (B1, C1, C4, C5 and C8 on the Ninja part); C3/W7; F6 (climb part).
- **Run by the kit but not counted:**
  - B1-brute: INCOMPLETE. Best chains: `[8,8,8,8,0]`; blow 5 missed at 4.5-4.8 m.
  - G3: came out PASS. 15 damage, no knock, no move.
  - D4: came out PASS. Stopped at the wall, 20 damage.
  - C7, H1, I1, I2, C9: INCOMPLETE, as in round 1.
  - M1 sky and ground: not checked.

## Old checks (frozen script, Test Character)
Script changes, per the rulings (copy of the file before the changes: `checks/agentic-course-project/.frozen-backup-r3/checks-004.mjs`):
- The 004 long fight: with no wind-up and no HP drop for 5 s, the Character walks to the Brute. The fight now runs up to 70 s (was 50 s).
- The punch tries, including 004-45: the same walk after 5 s with no wind-up.

Each run below had 0 other headless browsers at start:
- `old-checks/out/20261208-095245-p4615`: the full run, all groups, 20 min 44 s. PASS 109, FAIL 5, SETUP 0, REPLACED 14, INFO 1.
- `old-checks/out/20261208-101355-p4616`: a re-run of the unit step and group 005. PASS 13, FAIL 0.

| Old check (feature) | Result | Evidence |
|---|---|---|
| 004-11, 004-16, 004-17, 004-18, 004-24, 004-25, 004-38 (004: the long fight) | PASS | wind-ups 0.51-0.70 s; strikes `[25,25,25,15]`; Run over shown for 2.01 s; HP back after 2.04 s; new Brute 53 m away. The walk was needed 0 times |
| 004-36 | PASS | Run over and HP back; the walk was needed 0 times |
| 004-45 | PASS | the punch took 10 on the first try; the walk was needed 0 times |
| 003-10, 003-12, 003-21 | PASS | plate touched on the 2nd try; the timer did not move (25.28); timer rate 1.00 |
| all other lines of groups 001-005 | PASS / REPLACED | as in round 1 |
| **001-27, 002-23, 003-33, 004-40, 005-H1** (unit-test count lines of 001-005) | **INCOMPLETE** | see below |

**Unit-test lines (INCOMPLETE):**
- When: the unit step at the start of the full old-check run.
- What happened: 406/407. One test timed out at 5 s: `tests/double-jump.test.ts` "never hangs on the side of a box below its top". All five count lines therefore read FAIL.
- Every other run of the same suite at `860a3ac` passed 407/407:
  - the script's own re-run (p4616);
  - the init script;
  - `unit.mjs`;
  - a lone `npx vitest run`.
- Two readings, not picked:
  - (a) A flaky timing limit in the test: the same kind of 5 s timeout seen in round 2 on `brute-chase.test.ts`.
  - (b) A real slowdown that the count lines should catch.
- The lines last passed on `55fee32` (round 1), and again in the re-run of this round.
- What the user would see: nothing in play. It is a test that sometimes runs past its time limit.

Not changed: no game code and no other old-check file. `tasklist` shows no `chrome-headless-shell` and no part left running.
