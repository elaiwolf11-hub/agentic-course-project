# 011: a small cleanup before flight, and per-move stats
Version 6 (2026-12-18): the user's ruling on verify check C3-USED, through the hub: "A: fix the loop". In the six files (W9), a test's own loop that steps the fight counts as a copy of the game's order, so it goes through the shared step too.
Version 5 (2026-12-18): the user's rulings on the tester's wording questions W1 to W19, through the hub: "OK all 19". See "Wording rulings".
Version 4 (2026-12-18): the user's answer on U1, through the hub: "Fix it now, and start the tester". Criterion 5 is no longer optional.
Version 3 (2026-12-18): approved by the user for building, through the hub: "OK the spec". U1 is still open; it changes only criterion 5.
Version 2 (2026-12-18): adds the per-move stats (behaviour 4, criterion 6) and the user's three rules on move architecture, word for word through the hub: "Add only Step 2 to `011`, and move Step 1 to `012` to keep the `011` diff small." (readings 6 to 8). Still a draft; U1 is still open.
Version 1 (2026-12-17): first version, a draft for the user's OK. The user picked "small cleanup": only the code that flight (part 5) and melee (part 6) will touch. One line is open for the user (U1).

## Why
Flight and melee both add to **Spirit Warrior**'s moves. Today those moves sit inside the fight's one big file, which is 758 of its 800 allowed lines. This cleanup gives them their own place first, so flight and melee are built on clean ground. The player sees no change.

## Behaviour
1. **Nothing changes in the game.** A playtester opens the game as on `main` (41354d5) and finds every move, Enemy, number, sound and screen the same: **Spirit Warrior**'s punches and blows, ki blast, wave, feet beam and flight, charging ki, the super menu, the stun; the **Brute** and the **Ninja**; the **Test Character** and the **Stickman**.
2. **Spirit Warrior's moves have their own home.** The fight (`Combat`) keeps what belongs to the whole fight and to the **Enemies**. **Spirit Warrior**'s moves move to a class of their own, and the feet beam gets a class of its own next to the body hits. Flight and melee will then add to those, not to `Combat`.
3. **Repeated code is written once** where flight and melee would have to change it twice: the fight setup in the tests, the rule that the outline casts no shadow, and how a beam is laid between two points.
4. **Each move reads its numbers from its own stats.** Today **Spirit Warrior**'s 52 numbers are loose constants in `src/sim/spiritConfig.ts`. Each move gets one stats record (its damage, cost, reach, speed, cooldown and so on), and the code reads it through `getMoveStats(moveId)`. The numbers themselves stay exactly as they are.

## Acceptance criteria
1. The game plays exactly as on `main` 41354d5: the old checks pass on the **Test Character**, and **Spirit Warrior**'s moves and the **Enemies** do the same things at both commits.
2. `src/sim/combat.ts` and every file this cleanup adds are under 400 lines. **Spirit Warrior**'s moves (blows, ki blast, wave, feet beam and flight) are not in `combat.ts`, and the feet beam's state and its reset live in one class.
3. The fight tests share one setup that steps the game in the same order as the game itself (`Combat.beforeStep`, then the world step, then `Combat.step`). The six test files that copy it today use it, and each test still checks what it checked before.
4. One shared function turns on a figure's shadow and leaves out its outline, used by the model and the **Stickman**. One shared function lays a beam between two points, used by both beams.
5. The README's Controls table lists **Spirit Warrior**'s own keys, next to the **Test Character**'s.
6. Every one of the 52 numbers in `spiritConfig.ts` lives in a stats record with the same value. The moves' numbers are read only through `getMoveStats(moveId)`, and no code reads a move's number any other way. The records are read-only twice over: the type system refuses a change, and a change at run time throws.

## Numbers
| What | Value | Whose |
|---|---|---|
| Largest size of `combat.ts` and of each new file | under 400 lines | Tuning (the builder's pick: the course's usual file size; 800 is the hard limit) |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting value: check the behaviour a player would notice (for example "clearly faster than running"), never a band around the number.

## Readings (settled now, so the checks and the build agree)
1. **No behaviour change, also where the old code looks odd.** Where the move to new classes shows something the old code does oddly, the new code does the same, and the builder lists it for the user instead of changing it. Known now: the run-over reset clears the feet beam's hit timers but not whether the beam key is held (`combat.ts` 751-753).
2. **The Test Character's punch and slash stay in `Combat`.** They are the old checks' moves, and flight and melee do not touch them.
3. **A test that fails once it steps in the game's own order** has found a hidden bug: four of the six copies skip `Combat.beforeStep` today. The builder stops and asks the user before any game code changes because of it.
4. **What comes from the reviewer's list:** items 2 (the shadow rule), 3 (the feet beam inside `Combat`, and its size), 6 (the copied fight setup), 14 (the beam laid twice) and the README part of 8 (U1). The other items stay for the full sweep.
5. **One Brute and one Ninja at a time stays.** As far as the plans for flight and melee go, neither needs more **Enemies** at once. If the melee planning talk needs it, it comes back as its own feature.
6. **Co-op, the user's direction (2026-12-18):** "Co-op is 1–4 player PvE with host authority (no PvP, no rollback—drop the determinism, math, and Rapier blockers)." So 011 does not touch the random numbers, the maths functions or the physics engine for co-op's sake.
7. **The stats are read-only and read through one door (the user, 2026-12-18):** "keep per-move stats strictly `readonly` and read them through a `getMoveStats(moveId)` helper so buffs stack cleanly later." Buffs themselves are not built now. The move ids are the moves the player knows: the blows (with the last blow), the knock-away, the finisher, the ki blast, the wave, the feet beam and the body hit.
8. **The numbers that belong to no move** (his run and jump, his ki bar, and how long the flashes and the ki burst show) go into one read-only record for **Spirit Warrior** himself, read through one function in the same way. (The builder's pick: cheap to change, and the player cannot tell.)
9. **How it is checked:** the blind tester plays both commits and runs the old checks; the code parts (criteria 2 to 4 and 6) are read in the code and checked by the code reviewer.

## Next: 012 (not this spec)
- Step 1 of the move architecture: the values `Combat` changes during a fight go into records. The user's rule (2026-12-18): "design it as per-fighter `FighterState` records, not one global singleton."

## Wording rulings (the user, 2026-12-18: "OK all 19")
- **W1** "the same at both commits": the same as a player can see, hear and measure it. Frame-exact sameness is checked in the repo by `tests/fight-trace.test.ts`.
- **W2** "the old checks pass": every old check has the same result as on `main` 41354d5.
- **W3** "under 400 lines": a hard ceiling for this feature; a file of 400 lines or more fails criterion 2.
- **W4** Every line counts, blank lines and comments too.
- **W5** "every file this cleanup adds": every new file, the tests and the shared test setup included.
- **W6** "the moves are not in `combat.ts`": their rules and numbers live elsewhere; `combat.ts` may still pass each key or button to the matching move.
- **W7** "flight": not built yet (part 5), so the word adds nothing to check now.
- **W8** The feet beam's state and reset live in its class; the fight may call the reset from outside it.
- **W9** "the six test files": the six files at 41354d5 that copied the fight setup.
- **W10** "each test still checks what it checked before": the same tests, names and expected values. The one exception is the D13 test's run-up (the user's ruling A, 2026-12-18; log Run 242).
- **W11** "both beams": the feet beam and the wave.
- **W12** "the 52 numbers": as `spiritConfig.ts` holds them at 41354d5.
- **W13** "no code reads a move's number any other way": game code and tests alike.
- **W14** **Spirit Warrior**'s own numbers are read through a second function of their own, `getSpiritStats()`.
- **W15** The type system refuses any change to any value.
- **W16** Any change at run time throws: setting, adding or deleting a value.
- **W17** The README keeps one Controls table, one row per key, with the **Test Character**'s rows kept.
- **W18** The **Ninja**'s test keys are part of criterion 5.
- **W19** The same sounds start at the same moments.
- **C3-USED** (verify round 1, the user: "A: fix the loop"): in the six files (W9), a test's own loop that steps the fight is a copy too; it goes through the shared step. Other test files are outside criterion 3.

## The user's answer
- **U1, the README's Controls table (2026-12-18): "Fix it now".** The table gets **Spirit Warrior**'s own keys next to the **Test Character**'s: his blows, the ki blast, C to charge, Ctrl+Space for the feet beam, the super menu, and the **Ninja**'s test keys. Flight and melee will add their keys to the same table.

## Out of scope
- Any change a player could see or hear.
- The fight-state records (012), buffs, frame data, move tags and a skill tree.
- For the later full sweep: the README's other parts, the tab title and the key hint; the 10 small bugs from the scan; tests for `main()` and for drawing; the reviewer's other list items.
- More than one **Brute** or **Ninja** at a time (reading 5).
