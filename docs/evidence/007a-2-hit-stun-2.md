# 007a-2 Hit stun: verify round 2 (SHORT RE-CHECK)

**This is a short re-check.** It ran only the checks behind INCOMPLETE items I2 and I4 of round 1, plus install, tests, build and smoke. No old checks ran. Readings 21 and 23 were ruled Pass and were not re-run.

**Verdict: PASS-PENDING-RULINGS.** No FAIL. Two INCOMPLETE items are left for the user.

- Build: worktree `<local worktree>`, branch `feat/007a-2-hit-stun`, commit **39544ae** (spec v3). The worktree was clean before and after.
- `src/` is unchanged since 67cd6f1 and so since the last full run (c63b909). Only `docs/` changed.
- `init.ps1`: OK. Vitest 429 of 429 passed, the build passed and the smoke test passed. Log: `reports/agentic-course-project/init-007a2-r2.log`.
- Evidence is in `checks/agentic-course-project/007a-2-hit-stun/.ev/`. Logs are in `work/007a2-logs/r2-*.log`.
- The three parts (ninja, brute, extras) ran at the same time. No timing check failed, so nothing needed a re-run alone.

## Kit changes this round (tester side, product untouched)
These changes follow readings 22 and 24.
1. Before each Ninja blow and before the Ninja right click, the kit steps back in after the lunge's slide. It walks for up to 450 ms.
2. S1-miss counts a try only if the Brute stays 3.5 m or more away from the click until 400 ms after it.
3. S5e walks straight back in after blow 5's push and clicks at arm's length.
4. G7d right-clicks as soon as the Brute is in reach, and only clicks that hit count.

## Results
| Check | Result | Evidence | What the user would experience if failing |
|---|---|---|---|
| S3-ninja (T) | INCOMPLETE | 2 chains landed all five blows, `[8,8,8,8,16]`, with no gap in `stunned: yes`. Click gaps were 170/188/342/344 ms and 184/172/344/343 ms. Blows 2 and 3 went out faster than the 250-420 ms pace (item A) | - |
| R2-ninja (T) | PASS | The stun lasted 483 ms after 1 blow and 484 ms after 4 blows | - |
| S5a-ninja | PASS | `knocked: yes` then `no`. Pushed away (cos 1), with no stun after blow 5 and no attack while knocked (2 chains) | - |
| S5b-ninja | PASS | Blow-5 push of 1.75 m and 1.97 m. A lone knock-away pushed 5.5-5.75 m, so the ratio is 0.36 | - |
| S5c-ninja | PASS | Ended 3.02 m and 3.13 m away. The farthest blow that landed was at 2.25 m | - |
| S5d-ninja | PASS | Moved 5.04 m within about 2.3 s after the push | - |
| S5e-ninja | PASS | 2 step-in tries landed 8 damage and stunned | - |
| B-dmg-ninja | PASS | Chains `[8,8,8,8,16]`, lone knock-away 12, finisher 20: the same as the baseline | - |
| S6-ninja | PASS | 1 right click that landed on a stunned Ninja: the stun ended, the Ninja was pushed 10.5 m and took 20 damage. The other tries hit nothing (0 damage, not counted) | - |
| S1-miss-brute | PASS | 1 valid try: the Brute was 6.61 m away, with no HP drop and never `stunned: yes`. 1 void try was dropped (the Brute came to 2.4 m) | - |
| S5e-brute | INCOMPLETE | 1 try: the click went out at 2.79 m while the Brute was `leaping` and did not land. The 2nd chain gave no try (item B) | - |
| G7d | PASS | 2 Test Character right clicks hit at 1.05 m for 15 damage each and never showed `stunned: yes` | - |
| errors (ninja / brute / extras) | PASS | No page errors | - |

(T) = timing check. The parts also re-ran other checks because the asked checks need their reference scenes. None of those failed. They are not part of this round's verdict.

## INCOMPLETE items for the user
- **A. S3-ninja pace.** This is a kit miss, not product evidence. Both full Ninja chains held `stunned: yes` from blow 1 through blow 5 with no gap at all. But blows 2 and 3 went out about 170-190 ms apart, which is faster than the 3-a-second pace reading 19 asks for.
  - Reading (a): a faster pace is harder on the stun, not easier, so the chain holding counts as a Pass.
  - Reading (b): only the 3-a-second pace counts, so this needs a re-run with the pace fixed.
- **B. S5e-brute.** In the one try, the Brute was leaping when Spirit Warrior stepped in, and the blow did not land. There is no product evidence either way. S5e did pass on the Ninja in 2 tries.

## Status note
`src/` is unchanged since the last full run, so no full run is owed for this commit.
