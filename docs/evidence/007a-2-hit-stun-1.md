# 007a-2 Hit stun: verify round 1

**Verdict: PASS-PENDING-RULINGS.** No FAIL anywhere. INCOMPLETE checks are left for the user to rule on. Old checks: 114 PASS, 0 FAIL.

- Build: `<local worktree>`, branch `feat/007a-2-hit-stun`, commit **c63b909** (spec v2, readings 7-20). Clean worktree before and after.
- Init script: `init.ps1` OK (install, tests, build, smoke). Log: `reports/agentic-course-project/init-007a2-r1.log`.
- Date: 2026-12-08. Evidence: `checks/agentic-course-project/007a-2-hit-stun/.ev/`. The first judge output is kept in `.ev/brute-orig`, `.ev/ninja-orig` and `.ev/extras-run1`. Logs: `work/007a2-logs/`.

## Kit fixes this round (tester side, product untouched)
Three kit fixes changed verdicts, so the raw data is quoted here.
1. **S4-brute: the first judge said FAIL, now PASS.** The judge skipped an attack that starts in the same panel update as `stunned: no`.
   - Raw data: in 3 of 4 tails the Brute shows `winding up` in the very update the stun ends. In the 4th it shows it 51 ms later.
   - Example: the stun ends at 15342 ms with `winding up`, and Spirit Warrior loses 25 HP at 15942 ms.
   - The kit was corrected and the same data re-judged; nothing re-run.
2. **S1-miss-brute: the first judge said FAIL, now INCOMPLETE.** The Brute was far off when the try began, then ran in: 1.92 m away at the click and 1.78 m when the blow landed. So this was a blow at arm's length, not a test of a blow that misses.
3. **S6-ninja: the first judge said FAIL, now INCOMPLETE.** All 5 right clicks on a stunned Ninja did 0 damage, with Spirit Warrior 2.85-2.92 m away each time.
   - Cause: the Ninja's assassination lunge hits Spirit Warrior for 35 HP and slides them about 2 m back at the same moment blow 1 lands.
   - The Ninja itself stood still while stunned.
   - A right click that hits nothing does not test criterion 6.

## Results
| Check | Result | Evidence | What the user would experience if failing |
|---|---|---|---|
| P1-P4, P-errors | PASS | Stunned lines exact. They show only while that Enemy exists and come after all old lines. Test Character panel always `no` | - |
| S1-brute / S1-ninja | PASS | `stunned: yes` in the same update as the HP drop (2 Brute, 4 Ninja tries) | - |
| S1-still-brute / -ninja | PASS | 0 m moved while stunned (6 Brute, 2 Ninja windows) | - |
| S1-attack-brute | PASS | No attack started in 7 stun windows | - |
| S1-attack-ninja | INCOMPLETE | `throwing` and a 35 HP hit appear in the same update as `stunned: yes`; order unknown (item 1) | - |
| S1-walk-brute | PASS | Spirit Warrior backed off 3.65 m; the Brute moved 0 m during a 499 ms stun | - |
| S1-miss-brute | INCOMPLETE | Kit miss (fix 2) | - |
| S2-brute | PASS | Hit during `winding up`: no strike, Spirit Warrior lost 0 HP | - |
| S3-brute (T) | PASS | 2 chains, every blow landed `[8,8,8,8,16]`, no gap in `stunned: yes`, clicks 265-345 ms apart | - |
| S3-ninja (T) | INCOMPLETE | 4 tries: blow 1 landed each time, blows 2-5 were out of reach (the slide back, fix 3) | - |
| S4-brute (T) | PASS | The stun ended 467-500 ms after the last blow landed, after 1 blow and after 4 blows. The wind-up started at once (fix 1) | - |
| S4-ninja (T) | PASS | 1-blow tails: the stun ended at 483-484 ms and the Ninja then moved 4.9-5.1 m. The 4-blow tails are INCOMPLETE (blows did not land) | - |
| R2-brute (T) | PASS | 500 ms after 1 blow, 485 ms after 4 blows | - |
| R2-ninja (T) | INCOMPLETE | No 4-blow chain landed | - |
| S5a-brute | PASS | `knocked: yes` then `no`, pushed straight away, no stun after blow 5, no attack while knocked | - |
| S5b-brute | PASS | Blow-5 push 1.55 / 1.46 m against the lone knock-away's 5.21-5.31 m (ratio 0.3) | - |
| S5c-brute | PASS | Ends 2.77-2.78 m away; the farthest blow that landed was at 1.29 m | - |
| S5d-brute | PASS | Wind-up about 150 ms after the push; moved about 9.9 m within 3 s | - |
| S5e-brute | INCOMPLETE | The kit made no step-in try (2 chains, `stepIn: null`) | - |
| S5a-e-ninja, B-dmg-ninja | INCOMPLETE | No 5-blow chain on the Ninja landed (fix 3) | - |
| S6-brute | PASS | 3 tries: the stun ended, the Brute was knocked 10.2-11.5 m (1.96 times the lone knock-away; baseline finisher 10.85 m), 20 damage | - |
| S6-ninja | INCOMPLETE | Out of reach, 0 damage (fix 3) | - |
| S7-knock-brute / -ninja | PASS | Lone knock-away: 5.2-5.5 m, 12 damage, never `stunned: yes` | - |
| B-dmg-brute | PASS | `[8,8,8,8,16]`, lone knock-away 12, finisher 20: same as the baseline | - |
| R1-ninja | INCOMPLETE | No Ninja was stunned off the ground this round | - |
| errors-brute / -ninja | PASS | No page errors | - |
| D1 / D2 / D3 | PASS | Blow 5 pushed the Brute into the box, the Pillar and the Stage wall. It stopped at each one: not inside, not past, and on the Stage (ended at x 49.35) | - |
| D1-3-errors | PASS | None | - |
| J1 | PASS | 2 runs of 10 s at about 5 clicks a second. Longest stun 0.97 s / 1.0 s, 7 blow-5 pushes each run, the Brute acts after a push, combo 0-5, no errors | - |
| G7a / G7b / G7c / G7-line | PASS | Test Character punches and slash never stun, the Brute keeps acting, the line is always `no` | - |
| G7d | INCOMPLETE | 2 runs, 0 usable tries: the Brute was never at arm's length when the try started | - |
| G-errors | PASS | None | - |
| U1 | PASS | Vitest: 429 of 429 passed | - |
| U2 / U3 | PASS | 22 new stun tests and 6 new blow-5 or knock tests, all passing | - |
| U4 | PASS | All 407 earlier tests still pass | - |
| U5 | PASS | No browser in the suite | - |
| Old checks (frozen script, `?character=test`) | PASS | 114 PASS, 0 FAIL, 0 SETUP, 14 REPLACED, 1 INFO (004-stuck: the Brute stayed within 0.8 m with no wind-up once, the same INFO as before). `old-checks/out/20261208-120858-p4600/summary.md` | - |

(T) = timing check. The Brute, Ninja and extras parts and the old checks overlapped. No timing check failed, so nothing needed a re-run alone.

## INCOMPLETE items for the user
1. **The Ninja shows `throwing`, and Spirit Warrior takes the 35 HP lunge hit, in the same update the stun starts.**
   - In 13 of 14 Ninja stuns, the state changes from `assassinating` or `hiding` to `throwing` in the same panel update in which `stunned: yes` appears. It shows `throwing` for the whole stun.
   - In 4 of 14 Ninja stuns, the 35 HP assassination hit on Spirit Warrior shows in the same update as `stunned: yes` (at 17-56 ms after the click). No other HP loss happened during a stun.
   - The first shuriken hit (8 HP) came 120-150 ms after each stun ended (stuns of 0.45-0.52 s; first hit 625-758 ms after the click).
   - Reading (a): both the hit and the label come from the moment before the stun (the lunge lands, a throw is queued for after the stun). Fine.
   - Reading (b): the hit lands and the throw starts at the stun's own moment. Reading 20 counts that as an attack while stunned.
   - The panel cannot show which came first inside one update.
2. **Ninja chains are INCOMPLETE** (S3, R2, S5a-e, B-dmg and S6 on the Ninja). The Ninja's lunge hits Spirit Warrior and slides them about 2 m away just as blow 1 lands. A user who stands still cannot chain on a Ninja without stepping in. No spec line covers this, and the 007a behaviour is unchanged here.
3. **R1** (Ninja stunned in the air): no such moment came this round.
4. **S1-miss-brute, S5e-brute, G7d:** gaps in the kit's coverage (see the rows above). No product evidence either way.

## Wording lines
No new ones. Item 1 asks how reading 20 applies to an attack and a state label that change in the same update the stun begins.
