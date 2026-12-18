# 013: two fixes to the fighter records
Version 1 (2026-12-18): first version, a draft for the user's OK. The user started it, through the hub: "Fix the bugs and in the mean time we plan the new spec". It holds the two items the user ruled for "the next update" during 012: the criterion-4 test line (verify check C4-TEST-READ, spec 012 v4) and the reviewer's LATER item 1 of review 012-fighter-state-1, "A new fighter value goes in four places" ("Fix in next update").

## Why
The player sees no change. Both fixes protect co-op work to come:
- a test that really checks that stepping one fighter changes that fighter;
- a new fighter value (for example a buff timer) that cannot be forgotten when **Run over** starts a fighter afresh.

## Behaviour
1. **Nothing changes in the game.** A playtester opens the game as on `main` (ebf7c9c) and finds every move, **Enemy**, number, sound and screen the same, for **Spirit Warrior** and the **Test Character** alike.
2. **The criterion-4 test checks the stepped fighter against itself.** In `tests/fighter-state.test.ts`, the test "a fight steps one fighter, and the other fighter's record stays exactly as it was" ends by comparing the stepped fighter's record with that same fighter's record from before its steps. Today it compares it with the other fighter's record.
3. **Each fighter value is declared once.** (U1, the user's pick.) Today a new value in `FighterState` needs four edits: the type, `initialFighterState`, `afterRunOver` and the move's `*Part` type. A value left out of `afterRunOver` silently carries across a **Run over**.
   - **U1 A (the builder's pick): one place per value.** Each move owns its values in one table: for each value, its start value and what **Run over** does to it (start afresh, or keep). `FighterState`, `initialFighterState()`, `afterRunOver()` and the move's part type are all built from these tables. A new value is one edit, and the type system refuses one with no **Run over** rule.
   - **U1 B: one checked list.** The four places stay, plus one list that names every value's **Run over** rule. The type system refuses a value missing from the list, so nothing carries across silently. A new value is still four edits, plus the list.

## Acceptance criteria
1. The game plays exactly as on `main` ebf7c9c. `tests/fight-trace.test.ts` passes unchanged, with its traces not re-recorded, and the old checks give the same results as on ebf7c9c.
2. The criterion-4 test's last check compares the stepped fighter's record with its own record from before the steps. It fails if the fight leaves the stepped fighter's record unchanged.
3. `initialFighterState()` and `afterRunOver()` give records deep-equal to the ones on `main` ebf7c9c: the same start values, and after **Run over** the same values started afresh and the same values kept (spec 012 reading 1).
4. Under U1 A: every `FighterState` value is written in exactly one place under `src/`, with its start value and its **Run over** rule, and none of `FighterState`, `initialFighterState()`, `afterRunOver()` or the move part types lists the values by hand. Under U1 B: one list names every value's **Run over** rule, and a value missing from it is a type error.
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

## Out of scope
- Any new value, buff or co-op player. The game still has one **Character**.
- The other LATER items: one `apply()` for the merges, the 20 s test limit, the super menu's wave-cost test, the `FightHost` id switches, `cameraAim`, the other test files' own fight steppers, the D13 nudge edge.
- The **Enemy** state (the Brute, the Ninja, the shurikens).
