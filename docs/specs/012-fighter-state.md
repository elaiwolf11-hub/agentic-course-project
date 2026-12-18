# 012: each fighter's state in a record of its own
Version 1 (2026-12-18): first version, a draft for the user's OK. The user started it, through the hub: "Yes, start 012". It is Step 1 of the move architecture the user decided on 2026-12-18: "For Step 1 (`012`): design it as per-fighter `FighterState` records, not one global singleton." Co-op will be "1–4 player PvE with host authority" (the user, the same day).

## Why
Co-op will put up to four players in one fight. Today a **Character**'s fight values (health, ki, combo, the feet beam and more) are spread over five classes, and each class assumes there is only one **Character**. This feature gathers them into one plain record per fighter. A second player then needs only a second record. The player sees no change.

## Behaviour
1. **Nothing changes in the game.** A playtester opens the game as on `main` (b5e23ba) and finds every move, **Enemy**, number, sound and screen the same, for **Spirit Warrior** and the **Test Character** alike.
2. **Each Character's fight values are one record of its own.** Every value the fight changes for a **Character** lives in one plain, read-only `FighterState` record: its health, ki, combo, cooldowns, move clock, shots in flight and feet beam (the table below). The move code (today `Combat`, `SpiritFighter`, `FeetBeamMove` and `BodyHits`) keeps no changing values of its own. It reads a fighter's record and gives back a new one.
3. **Two fighters never share state.** With two records side by side, a step of one leaves the other exactly as it was. The game itself still has one **Character**; the second record exists only in a test.

## Acceptance criteria
1. The game plays exactly as on `main` b5e23ba. `tests/fight-trace.test.ts` passes unchanged, with its traces not re-recorded (they come from 41354d5), and the old checks give the same results as on b5e23ba.
2. Every value in the table's "Fighter" rows lives in `FighterState`. During a fight, no field of `Combat`, `SpiritFighter`, `FeetBeamMove` or `BodyHits` changes, except the one that holds the record.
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
| the Run-over timer | `Combat` | open: U2 |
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
6. **`getMoveStats(moveId)` stays as the user named it,** unless U1 says otherwise.
7. **How it is checked:**
   - Criterion 1: the fight replay test, plus the tester playing both commits.
   - Criteria 2 to 5: read in the code and its tests at the verify commit.

## Open for the user (before building)
- **U1, buffs and `getMoveStats`.** Buffs will be per fighter, so reading a move's numbers may one day need to know whose move it is. A: keep `getMoveStats(moveId)` as it is in 012, and when buffs are built, read through a per-fighter wrapper around it (my pick: buffs are not built yet, and the type checker finds every place to change then). B: change it now to `getMoveStats(moveId, fighter)`, which gives the same numbers until buffs exist.
- **U2, Run over.** When a **Character** dies, the game counts down to the respawn (Run over). In co-op, is that countdown each player's own, or the whole fight's? A: each player's own; the timer goes into `FighterState` (my pick: one player's death does not stop the others, as in Risk of Rain 2). B: the whole fight's; the timer stays with the fight. Either way, nothing changes in the game today.

## Out of scope
- More than one player in the game, co-op and networking.
- The **Enemies**' state (the Brute's and Ninja's actors, the pin, the shurikens).
- One Simulation per fighter; position and velocity stay in the Simulation.
- Buffs, frame data, move tags and a skill tree.
- The reviewer's later item on the fight's Enemy id switches (`FightHost`).
