# 004 · Basic combat, health and the Brute

Status: v1 approved by the user on 2026-12-02. Decisions come from the grill with the user on 2026-12-02 and the Enemy designs the user approved earlier that day. Includes the stickman **Character** the user asked for while reviewing the draft.
Changed in v1.1 (2026-12-03): the landing shockwave reaches only a **Character** at about the height the **Brute** landed on. Tester verify run 2 found that v1 did not say whether "within 3 m" counts height; the user decided that height protects you from the shockwave. Wording only: the build already works this way.
Changed in v1.2 (2026-12-03): only the end of a jump the **Brute** took is a landing; stepping off an edge is walking, with no ring and no shockwave. The user ruled this in tester verify run 3. Wording only: the build already works this way.
Builds on: [001 · Movement in a Stage](001-stage-movement.md) v7, [002 · Superhuman jump](002-superhuman-jump.md) v2 and [003 · Test Course](003-test-course.md) v2. Nothing in 001, 002 or 003 changes.
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md). Parts that wait on later specs are listed in [docs/unfinished.md](../unfinished.md).

## Why

The game needs a fight before it needs trees, **Summons** or a **Boss**. This spec adds the test **Character**'s basic attacks, its health, what happens at zero health, the shared base every **Enemy** is built on, and the first **Enemy**: the **Brute**. The **Brute** has fixed numbers all game, so it is the player's measuring stick of growth. For testing it is tuned so the **Character** is about even with it or a bit weaker; the user will tune the numbers after playing.

## Behaviour

### Attacks (the test Character)

Attacks belong to each **Character**. This spec gives the test **Character** two basic attacks.

1. **Punch:** left click. One punch per click, reaching about 1.5 m in front of the **Character**. It hits every **Enemy** in that reach. No combo chain.
2. **Ranged slash:** right click. A visible crescent flies straight toward a small crosshair in the centre of the screen. It travels up to about 20 m and stops at the first **Enemy** or obstacle it hits.
3. Both attacks have a cooldown. Clicking during a cooldown does nothing.

### Health

4. The **Character** has 100 HP. Its health bar sits in the top-left corner: the **Character**'s name above a red bar. When the **Character** takes damage, a lighter "recent damage" strip behind the bar shrinks down to the new value over a moment, so the size of the hit stays visible.
5. The **Character** is **Out of Combat** 15 s after it last dealt or took damage. While **Out of Combat** it heals 5 HP per second, up to its maximum. Dealing or taking damage ends **Out of Combat** at once.

### Zero health

6. When the **Character**'s health reaches 0, a "Run over" message shows for about 2 s. Then the **Character** respawns at the start position with full health, and the **Brute** respawns at a new random spot (unless spawning is paused, item 19). The **Test Course** best time is kept.
7. This stands in for the framing's "the **Run** ends and the game returns to **Character** select" until **Character** select exists. Losing the **Run Tree** and keeping the **Mastery Tree** are written in [docs/unfinished.md](../unfinished.md).

### Every Enemy (the shared base)

8. Every **Enemy** has: HP, a speed, its attacks, a way of moving through the **Stage**, a reaction to the player's view, a reaction to shadow, fixed or scaled numbers, and a personality rule (the lore that drives its behaviour).
9. Every **Enemy** has a health bar over its head and is a placeholder stickman built from separate parts (head, body, arms, legs) in its own colour. The parts are separate so a real 3D model can replace them later.
10. When an **Enemy**'s HP reaches 0 it is defeated and disappears.
11. Built now: HP, speed, attacks, movement, the fixed-or-scaled setting, the personality rule, the health bar and the stickman. Present in the code but empty: the reaction to the player's view, the reaction to shadow, scaled numbers and **Run Points** on a defeat. The **Brute** needs none of the empty ones.

### The Brute

12. The **Brute** is big (about 1.6 times the **Character**'s height), has high HP and no special ability: only speed and strength. Its numbers are fixed and live in one tuning file.
13. **Pride:** it always knows where the **Character** is and comes at it head-on, in a straight line. It never flanks and never looks for a detour.
14. **Attack:** when the **Character** is in reach, it winds up a punch that is visible for 0.6 s, then strikes. A **Character** still in reach when the strike lands takes the damage. Then it waits before the next wind-up.
15. **Jump:** when a platform, a box or the **Character** above it blocks the straight line, it jumps straight up at it. Its jump is about 4 m, higher than the **Character**'s single jump. It takes off fast and comes down fast, so it looks heavy, not floaty. When it comes down from a jump it took, a visible shockwave ring spreads out (stepping off an edge is walking, not a landing): a **Character** within about 3 m, measured flat, whose feet are within about 1.5 m of the height the **Brute** landed on, takes damage and is knocked back. A **Character** higher or lower than that is safe, even right beside the landing. The ring shows either way, and the camera shakes a little if the **Character** is close.
16. **Leaving:** if it cannot reach the **Character** for about 4 s, it gives up and walks away, back to where it spawned. It comes again when the **Character** is reachable.
17. **Spawning (test setup until Summon exists):** one **Brute** at a time. It spawns at a random spot on open ground, at least 15 m from the **Character**, not inside the **Test Course** corner and not inside an obstacle. It spawns when the page loads, 5 s after it is defeated or erased, and after "Run over", each time at a new random spot.

### Test keys and the debug panel

18. **Del** erases the current **Brute** at once. Erasing is not a defeat.
19. **End** pauses **Brute** spawning, and pressing it again resumes it. While paused, a "Brute spawns: paused" label shows on screen; the current **Brute** stays until it is erased or defeated, and no new one comes. On resume, if no **Brute** is on the **Stage**, one spawns at a random spot at once. The pause stays through "Run over" and ends only on End or a page reload.
20. The F3 debug panel (from 001) also shows the **Character**'s HP and whether it is **Out of Combat**, and the **Brute**'s HP, position and state (chasing, winding up, jumping, leaving).

### The Character's look

21. The **Character** is also a placeholder stickman built from separate parts (head, body, arms, legs), replacing the red capsule. It stays red, so it never looks like an **Enemy**. Only the look changes: its height, its physics body and all movement from 001, 002 and 003 stay the same.

## Acceptance criteria

Each one must be checkable and able to fail.

1. A punch on a **Brute** within 1.5 m in front takes 10 HP; the same punch at 2.5 m takes nothing. Punches closer together than the cooldown deal damage only once.
2. A right click sends a visible crescent toward the crosshair. It takes 15 HP from the first **Brute** in its path within 20 m, stops there, and does nothing to a **Brute** beyond 20 m. A second right click within 1.5 s fires nothing.
3. The health bar is in the top-left corner with the **Character**'s name, starts full at 100 HP, and drops by the damage taken. The "recent damage" strip is visible right after a hit and shrinks to the new value.
4. After taking damage, health does not rise for 15 s. After 15 s with no damage dealt or taken, it rises about 5 HP per second and stops at 100. Dealing or taking damage during the healing stops it.
5. At 0 HP, "Run over" shows, and within about 3 s the **Character** is at the start position with 100 HP. The **Test Course** best time is the same as before.
6. The **Brute** is about 1.6 times the **Character**'s height, built from separate parts, in its own colour, with a health bar over its head that drops when it is hit. It starts at 300 HP.
7. The **Brute** moves toward the **Character** in a straight line at about 80% of the **Character**'s run speed, with no detour around obstacles.
8. When the **Character** stays in reach, the **Brute**'s wind-up is visible for about 0.6 s before each strike, a strike takes 25 HP, and strikes are at least 1.5 s apart after the wind-up. A **Character** that leaves reach during the wind-up takes no damage.
9. The **Brute**'s jump peaks at about 4 m (within 10%). Landing within 3 m of the **Character**, measured flat, with the **Character**'s feet within about 1.5 m of the landing height, takes 10 HP and pushes the **Character** away. Only the end of a jump counts: stepping off an edge makes no ring and does no damage. Landing farther away, or more than about 1.5 m higher or lower (for example on top of a 3 m box beside a **Character** on the ground), takes nothing.
10. With the **Character** on a spot the **Brute** cannot reach, the **Brute** jumps at it, and after about 4 s walks back toward its spawn spot. When the **Character** comes down to reachable ground, the **Brute** comes again.
11. At 0 HP the **Brute** disappears, and a new one appears about 5 s later. Over 20 spawns, every spawn spot is at least 15 m from the **Character**, outside the **Test Course** corner and outside every obstacle, and the spots are not all the same.
12. Del removes the **Brute** at once; a new one appears about 5 s later. End then Del: no new **Brute** comes for at least 10 s, the paused label shows, and pressing End again brings one at once. The pause is still on after a "Run over".
13. The F3 panel shows the **Character**'s HP and **Out of Combat** state, and the **Brute**'s HP, position and state.
14. The **Enemy** base has a place for the view reaction, the shadow reaction, scaled numbers and **Run Points** on a defeat; each one is listed in [docs/unfinished.md](../unfinished.md).
15. The damage, cooldown, health, regen, **Brute** movement, jump and spawn rules are plain logic with automated tests that run without a browser. All tests from 001, 002 and 003 still pass.
16. The **Character** shows as a red stickman built from separate parts, with no capsule left visible. Its height and its movement numbers (run speed, jump heights, dash) are the same as before.

## Numbers

All **Brute** numbers are fixed and live in one tuning file. The user tunes them after playing.

| What | Value |
|---|---|
| **Character** HP | 100 |
| Punch | 10 damage, about 1.5 m reach, 0.35 s between punches |
| Ranged slash | 15 damage, about 20 m range, 1.5 s cooldown |
| **Out of Combat** | 15 s after the last damage dealt or taken |
| Regen while **Out of Combat** | 5 HP per second |
| "Run over" message | about 2 s |
| **Brute** HP | 300 |
| **Brute** size | about 1.6 times the **Character**'s height |
| **Brute** speed | about 80% of the **Character**'s run speed |
| **Brute** strike | 25 damage, 0.6 s visible wind-up, at least 1.5 s between strikes |
| **Brute** jump | about 4 m peak, fast up and fast down |
| **Brute** landing shockwave | 10 damage and a knockback within about 3 m measured flat, only within about 1.5 m of the landing height |
| **Brute** gives up | after about 4 s unable to reach the **Character** |
| **Brute** spawn | at least 15 m from the **Character**, outside the **Test Course** corner and obstacles; 5 s after a defeat or erase |
| Test keys | Del erases the **Brute**; End pauses or resumes spawning |

## Decisions

Settled with the user on 2026-12-02:

- Attacks belong to each **Character**. For testing: a basic ranged slash and punches.
- The health bar sits in the top-left corner, following an example screenshot the user sent: name above a red bar with a "recent damage" strip.
- Health comes back while **Out of Combat** (15 s, changed from a proposed 5 s), and later through lifesteal upgrades.
- On death the player loses the **Run Tree** upgrades and keeps the **Mastery Tree**. Neither tree exists yet, so 004 respawns the **Character** and lists both in [docs/unfinished.md](../unfinished.md).
- For testing, the **Brute** is tuned so the **Character** is about even with it or a bit weaker. The user tunes it after playing.
- The **Brute** spawns at random spots (chosen over one fixed spot), to try fights in different situations.
- The **Brute**'s jump is bigger than the **Character**'s, with force behind it, to show its strength (chosen over a 2 m jump).
- Del erases the **Brute**; End pauses and resumes spawning (chosen over a respawn key).
- The **Character** becomes a red stickman like the **Enemies**, instead of the red capsule (asked by the user while reviewing the draft).
- An **Enemy** mechanic that has all it needs now is built; one that waits on later work gets a place in the code but stays empty, and goes on the unfinished list.

## Out of scope

- The Ninja, the Rival and the **Boss** (specs 005, 006 and later).
- The **Run Tree**, the **Mastery Tree**, **Techniques**, lifesteal and **Run Points**.
- **Character** select and a second **Character**'s attacks.
- **Summon**, the **Exit**, more than one **Brute** at a time.
- Real 3D models, sound, animations beyond the placeholder stickman.
