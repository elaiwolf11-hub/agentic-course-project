# 012: each fighter's state in a record of its own
Version 4 (2026-12-18): the user's ruling on verify check C4-TEST-READ, through the hub: "So from what I understood the issue isn't in this version but the test is broken, so for this version pass, but in the next update fix the test". See "Verify rulings".
Version 3 (2026-12-18): the user's rulings on the tester's wording questions W1-W18, through the hub, after the hub summarized the builder's picks: "Approve." (all 18 as the builder picked). See "Wording rulings".
Version 2 (2026-12-18): approved by the user for building, through the hub: "OK spec, A and A". U1 A: `getMoveStats(moveId)` stays; a per-fighter wrapper comes with buffs. U2 A: the Run-over countdown is each player's own, in `FighterState`. Criterion 2's wording is fixed to match the table: `Combat` may still change its fight-wide values (the spawners).
Version 1 (2026-12-18): first version, a draft for the user's OK. The user started it, through the hub: "Yes, start 012". It is Step 1 of the move architecture the user decided on 2026-12-18: "For Step 1 (`012`): design it as per-fighter `FighterState` records, not one global singleton." Co-op will be "1–4 player PvE with host authority" (the user, the same day).

## Why
Co-op will put up to four players in one fight. Today a **Character**'s fight values (health, ki, combo, the feet beam and more) are spread over five classes, and each class assumes there is only one **Character**. This feature gathers them into one plain record per fighter. A second player then needs only a second record. The player sees no change.

## Behaviour
1. **Nothing changes in the game.** A playtester opens the game as on `main` (b5e23ba) and finds every move, **Enemy**, number, sound and screen the same, for **Spirit Warrior** and the **Test Character** alike.
2. **Each Character's fight values are one record of its own.** Every value the fight changes for a **Character** lives in one plain, read-only `FighterState` record: its health, ki, combo, cooldowns, move clock, shots in flight and feet beam (the table below). The move code (today `Combat`, `SpiritFighter`, `FeetBeamMove` and `BodyHits`) keeps no changing values of its own. It reads a fighter's record and gives back a new one.
3. **Two fighters never share state.** With two records side by side, a step of one leaves the other exactly as it was. The game itself still has one **Character**; the second record exists only in a test.

## Acceptance criteria
1. The game plays exactly as on `main` b5e23ba. `tests/fight-trace.test.ts` passes unchanged, with its traces not re-recorded (they come from 41354d5), and the old checks give the same results as on b5e23ba.
2. Every value in the table's "Fighter" rows lives in `FighterState`. During a fight, no field of `SpiritFighter`, `FeetBeamMove` or `BodyHits` changes, and the only fields of `Combat` that change are the one that holds the record and the fight's own values in the table's last row.
3. `FighterState` is plain data: no class instance, function or physics handle inside it, and `structuredClone(state)` is deep-equal to `state`. It is read-only: the type system refuses a change to any of its values.
4. A test holds two `FighterState` records, steps the fight for one, and the other stays deep-equal to what it was.
5. `src/sim/combat.ts` and every file this feature adds or changes under `src/` are under 400 lines.

## Where each value goes
| Value today | Where it is today | Goes to |
|---|---|---|
| health, the damage trail, hits taken | `Combat` | Fighter |
| punch and slash cooldowns, slashes in flight (**Test Character**) | `Combat` | Fighter |
| move clock, flying | `Combat` | Fighter |
| combo, the last blow's pushes | `SpiritFighter` | Fighter |
| ki, ki blasts in flight, the next ki blast's id | `SpiritFighter` | Fighter |
| the feet beam: on, timers, held time, broken, throws seen | `FeetBeamMove` | Fighter |
| the body hits: hit this press, stun on landing, settling | `BodyHits` | Fighter |
| the Run-over timer | `Combat` | Fighter (U2 A) |
| the Brute's pin and leap hit, the Brute and Ninja actors, shurikens | `BruteFight`, `NinjaFight`, the actors | stays with the **Enemy** (out of scope) |
| the spawners, the random numbers | `Combat`, `NinjaFight` | stays with the fight: one per fight, made with it |

## Numbers
| What | Value | Whose |
|---|---|---|
| Most lines in a file | under 400 | Tuning (the builder's pick; 800 is the hard limit) |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting value: check the behaviour a player would notice, never a band around the number. Exception, as ruled for 011 (W3): the 400 lines here are checked as a hard ceiling for this feature.

## Readings (settled now, so the checks and the build agree)
1. **No behaviour change, also where the old code looks odd.** Odd old behaviour is kept as it is and listed for the user, as in 011. For example: Run over clears the feet beam but not its held time, its broken flag or the throws it has seen, and the hits-taken count runs on across Run overs. The new record must carry those values across a Run over in exactly the same way.
2. **"Plain data"** means what `structuredClone` copies exactly: numbers, booleans, strings, arrays, plain objects, `Map` and `Set`. Physics stays in the Simulation; the record holds no physics body, position or velocity.
3. **"Read-only"** is checked by the type system only. Unlike the move stats in 011, the records are not frozen at run time, because a new one is made every step. (The builder's pick: cheap to change, and the player cannot tell.)
4. **Shots in flight belong to the fighter who threw them.** That covers the **Test Character**'s slashes and **Spirit Warrior**'s ki blasts. The next ki blast's id is counted per fighter.
5. **The Brute's pin** (whom it pins, and its leap hit) is the **Brute**'s state. It stays with the **Enemy** and is out of scope.
6. **`getMoveStats(moveId)` stays as the user named it** (U1 A). A per-fighter wrapper comes when buffs are built.
7. **How it is checked:**
   - Criterion 1: the fight replay test, plus the tester playing both commits.
   - Criteria 2 to 5: read in the code and its tests at the verify commit.

## The user's answers (2026-12-18: "OK spec, A and A")
- **U1, buffs and `getMoveStats`: A.** Keep `getMoveStats(moveId)` in 012. When buffs are built, moves read through a per-fighter wrapper around it.
- **U2, Run over: A.** The Run-over countdown is each player's own and lives in `FighterState`. In co-op, one player's death does not stop the others.

## Wording rulings (2026-12-18, the user: "Approve.")
The tester's wording file `012-fighter-state-wording.md` lists each line and its readings A and B. The user approved the builder's pick for each:

| W | Ruling | Why |
|---|---|---|
| W1 | **A for the fight's numbers, B for the screen** | Every number and event is the same to the last digit at every fixed step: the fight replay proves it. Pixels and frame timing differ between any two runs of the same commit, so screens are compared as a player sees them. |
| W2 | **A** | A shot's own position and direction were always the shot's data (on `main` too). Only the fighter's body, position and velocity stay in the Simulation. |
| W3 | **B** (holds) | Read-only at every depth: every nested type is read-only, and the tests check, through tsc, that inner fields, the shot lists, a Map and a Set all refuse changes. |
| W4 | **A** (B holds too) | The file `tests/fight-trace.test.ts` itself is unchanged. The shared setup it imports is unchanged too. |
| W5 | **A** (holds) | Every line counts. The biggest file is 375 lines. |
| W6 | **A** (holds) | Every file the feature touches ends under 400. None was over 400 before. |
| W7 | **A** (holds) | The rule binds the move code under any name, including the new `PunchSlashMoves`; the test walks every class the fight holds. |
| W8 | **A** | Exactly one field holding one record. The list of records comes with co-op (out of scope). |
| W9 | **B** (holds) | Every value the fight changes for a Character is in the record. The test shows that only the record's field and the spawner change in Combat. The Enemies' own state, such as the Brute's pin, stays with the Enemy (reading 5). |
| W10 | **A** | In `Combat` only the record and the spawners change. The Enemies' own objects change inside themselves, which is out of scope. |
| W11 | **B, except values that vary between two runs of the same commit** | The same verdict and the same value; frame rate and real time get the verdict only. |
| W12 | **A** (holds) | The whole fight, Run over and respawn included; the test plays through Run overs. Setting up a new fight is not "during a fight". |
| W13 | **A** (holds) | The move code has no changing fields at all, not even for a moment. |
| W14 | **A** | A full game step, the fight and its Simulation together, as the game runs. |
| W15 | **B** (holds) | No physics handle of any kind in the record. Enemy target ids, like the Brute's, are game ids, not physics handles. |
| W16 | **A** (holds) | A type named exactly `FighterState`. |
| W17 | **B** (holds) | Every value carries across a Run over exactly as before, named or not. The reviewer traced it against `main`, and a full dump through 15 Run overs was byte-identical. |
| W18 | **A** | With one player nothing changes: the Run over still ends the fight and the respawn clears the Enemies, as on `main`. Only the countdown's home moved. |

## Verify rulings (2026-12-18)
- **C4-TEST-READ: PASS for 012** (reading B). The user: "So from what I understood the issue isn't in this version but the test is broken, so for this version pass, but in the next update fix the test". The criterion-4 test's last line compares the stepped fighter with the other fighter's record; it would also pass if the stepped fighter never changed. The fighter does change during the test, so criterion 4 is met. The line is fixed in the next update: it will compare the stepped fighter with its own record from before the step.

## Out of scope
- More than one player in the game, co-op and networking.
- The **Enemies**' state (the Brute's and Ninja's actors, the pin, the shurikens).
- One Simulation per fighter; position and velocity stay in the Simulation.
- Buffs, frame data, move tags and a skill tree.
- The reviewer's later item on the fight's Enemy id switches (`FightHost`).
