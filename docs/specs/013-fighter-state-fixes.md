# 013: two fixes to the fighter records
Version 3 (2026-12-18): the user's rulings on the tester's wording questions W1-W17, through the hub, after the hub explained the builder's picks in four groups (voice call): group 1 (W1-W3, W14) "Okay, so that okay, so I agree to that"; group 2 (W4-W5) "Yes, I'm fine with that"; group 3 (W6-W12, W15, W16) "Yes.", with W8 asked on its own ("so the beam stays as one thing": "Yes."); group 4 (W13, W17) "Ok Group 4". All 17 as the builder picked. See "Wording rulings".
Version 2 (2026-12-18): approved by the user for building, through the hub: "A", the answer to "OK spec 013, and which fix for U1?" (both options began "OK spec"). U1 A: each fighter value is written in one place. U1 B is dropped from behaviour 3 and criterion 4.
Version 1 (2026-12-18): first version, a draft for the user's OK. The user started it, through the hub: "Fix the bugs and in the mean time we plan the new spec". It holds the two items the user ruled for "the next update" during 012: the criterion-4 test line (verify check C4-TEST-READ, spec 012 v4) and the reviewer's LATER item 1 of review 012-fighter-state-1, "A new fighter value goes in four places" ("Fix in next update").

## Why
The player sees no change. Both fixes protect co-op work to come:
- a test that really checks that stepping one fighter changes that fighter;
- a new fighter value (for example a buff timer) that cannot be forgotten when **Run over** starts a fighter afresh.

## Behaviour
1. **Nothing changes in the game.** A playtester opens the game as on `main` (ebf7c9c) and finds every move, **Enemy**, number, sound and screen the same, for **Spirit Warrior** and the **Test Character** alike.
2. **The criterion-4 test checks the stepped fighter against itself.** In `tests/fighter-state.test.ts`, the test "a fight steps one fighter, and the other fighter's record stays exactly as it was" ends by comparing the stepped fighter's record with that same fighter's record from before its steps. Today it compares it with the other fighter's record.
3. **Each fighter value is declared once.** (U1 A, the user's pick of 2026-12-18.) Today a new value in `FighterState` needs four edits: the type, `initialFighterState`, `afterRunOver` and the move's `*Part` type. A value left out of `afterRunOver` silently carries across a **Run over**.
   - **One place per value.** Each move owns its values in one table: for each value, its start value and what **Run over** does to it (start afresh, or keep). `FighterState`, `initialFighterState()`, `afterRunOver()` and the move's part type are all built from these tables. A new value is one edit, and the type system refuses one with no **Run over** rule.

## Acceptance criteria
1. The game plays exactly as on `main` ebf7c9c. `tests/fight-trace.test.ts` passes unchanged, with its traces not re-recorded, and the old checks give the same results as on ebf7c9c.
2. The criterion-4 test's last check compares the stepped fighter's record with its own record from before the steps. It fails if the fight leaves the stepped fighter's record unchanged.
3. `initialFighterState()` and `afterRunOver()` give records deep-equal to the ones on `main` ebf7c9c: the same start values, and after **Run over** the same values started afresh and the same values kept (spec 012 reading 1).
4. Every `FighterState` value is written in exactly one place under `src/`, with its start value and its **Run over** rule, and none of `FighterState`, `initialFighterState()`, `afterRunOver()` or the move part types lists the values by hand.
5. A value with no **Run over** rule is a type error. A test shows it with `@ts-expect-error`, so the test fails if the type system ever accepts one.
6. Every file this feature adds or changes under `src/` is under 400 lines.

## Numbers
| What | Value | Whose |
|---|---|---|
| Most lines in a file | under 400 | Tuning (as in 012; 800 is the hard limit) |

## Readings (settled now, so the checks and the build agree)
- **Reading 1:** criterion 3 compares with the values `main` ebf7c9c gives (spec 012 reading 1's start-afresh and kept lists). The kept values stay kept, even where a co-op rule may later change them.
- **Reading 2:** the shape of `FighterState` (its value names and nesting) stays as in 012, so every 012 test runs unchanged. The one exception is the criterion-4 test's last line (behaviour 2).
- **Reading 3:** behaviour 2 changes a test by the user's ruling of 2026-12-18 ("in the next update fix the test"). It is not a change made to get a test to pass.
- **Reading 4:** "the move's part type" means the type for the part of the record one move gives back (today `SpiritPart`, `BeamPart`, `PunchSlashPart`).

## Wording rulings (the user, 2026-12-18)
The tester's wording questions on version 2 (`013-fighter-state-fixes-wording.md`), each with the reading chosen.

| W | Reading | What it means |
|---|---|---|
| W1 | A for numbers and moments, B for the screen | The fight replay is exact; pictures may differ by pixels no player sees (as 012 W1). |
| W2 | A | `tests/fight-trace.test.ts` is byte for byte as on ebf7c9c. |
| W3 | B, except values that vary between runs | Each old check passes or fails as before and measures the same values, except values that vary from run to run (as 012). |
| W4 | A | "Unchanged" means the same values (deep-equal), even in a new object. |
| W5 | B | The criterion-4 test may change as far as its new last check needs (a line that keeps the stepped fighter's record from before its steps, a comment). |
| W6 | A | Deep-equal as a test library compares: the order of keys and of Map or Set entries does not count. |
| W7 | B | For any record of the right shape, including mixes no fight can reach. |
| W8 | A | Each top-level value of the record counts as one value. The feet beam is one value with one Run-over rule: it stops the beam and forgets its hits, and keeps its held time, break and throws seen. |
| W9 | A | A value's start value and Run-over rule are stated once; its name may appear where the moves use it. |
| W10 | A | None of `FighterState`, `initialFighterState()`, `afterRunOver()` or the move part types names a single value; they are built from the tables. |
| W11 | A | "No Run-over rule" means a table entry with its rule left out. A rule may start the value afresh, keep it, or mix both (the beam). |
| W12 | B | The type check over the test files (`tsc`, as run by `npm run build`) fails. |
| W13 | A | Every line counts, blank lines and comments included. |
| W14 | A | Every test that exists at ebf7c9c. |
| W15 | B | One table entry, even if it spans several lines. |
| W16 | A | `SpiritPart`, `BeamPart` and `PunchSlashPart` keep their names. |
| W17 | A | 400 is the pass line: a file at 400 lines or more fails criterion 6. |

## Out of scope
- Any new value, buff or co-op player. The game still has one **Character**.
- The other LATER items: one `apply()` for the merges, the 20 s test limit, the super menu's wave-cost test, the `FightHost` id switches, `cameraAim`, the other test files' own fight steppers, the D13 nudge edge.
- The **Enemy** state (the Brute, the Ninja, the shurikens).
