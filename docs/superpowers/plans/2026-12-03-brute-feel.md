# 005 Brute feel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish the Brute: the two bodies solid for each other, the leaving fix, the leap, riding on its head with the reach-up punch, the punch knockback, a box blocking the shockwave, and two new F3 lines.

**Architecture:** Decisions stay pure logic in `brain.ts` and a new `leap.ts` (launch solve, target, cooldown); physics questions (path clear, what is under whom, carrying a rider) live in `bruteBody.ts` and `simulation.ts`; `combat.ts` turns events into damage, pins and knockback. Every body move ends with `syncCollisionLookup` (done, commit d45a603).

**Tech Stack:** TypeScript, Rapier `@dimforge/rapier3d-compat` 0.21, Three.js, Vitest.

**Spec:** `docs/specs/005-brute-feel.md` v1.1

## Global Constraints

- All Brute numbers live in `src/sim/enemies/bruteTuning.ts` (spec: "the one tuning file").
- Leap range 5 to 15 m flat; cooldown 8 s from take-off; peak 4 to 5 m above take-off (aim 4.3 m); crouch 0.3 s; highest spot 4 m above its feet; lands within 1 m flat of the target.
- Pinned 0.2 s, no extra damage; head notice 1 s; reach-up wind-up 0.6 s, 25 damage.
- Punch knockback about 8 m flat on open ground (within 20%), more lift than the shockwave push (shockwave stays 12 m/s, lift 5).
- Shockwave line: from 1 m above the landing feet spot to the Character's centre (waist); only what the line crosses blocks.
- Leaving and blocked: gives up jumping after 4 s and stands; leaves that state with the same "worth another try" test as 004.
- F3 Brute state words: "chasing", "winding up", "jumping", "leaving", plus "leaping" (crouch, flight and pin) and "noticing" (the reach-up wind-up).
- All 001 to 004 tests keep passing, except rows replaced by the spec's "What changes in 004" table.

## Review Focus

1. Character on the head when the Brute hops at a box: the rider must go up with it, not block the hop (Task 5 test "rider rides a hop").
2. Leap launched while the Character dashes away: the Brute must not steer (Task 4 test "no steering after take-off").
3. Brute erased (Del) or Run over during a pin: the Character must not stay pinned (Task 4 test "pin ends when the Brute is removed").
4. Leap target with the Character in the air above a box: lands on the box top, not mid-air (Task 4 test "airborne Character: target is the surface below").
5. Punch from the head: the 004 punch height check must allow a Character resting on the head (Task 5 test "punch from the head hits").

---

### Task 1: Leaving Brute stops jumping (item 15, criterion 11)

**Files:** Modify `src/sim/enemies/brain.ts` (`leave`), `BrainState` gains `homeBlocked: number`. Test: `tests/brute-brain.test.ts`.

- [ ] Test "a leaving Brute blocked on its way home jumps for about 4 s, then stands": perception blocked + grounded every step; jumps at t < 4 s, no jump and zero move from 4.1 s on; still `mode === "leaving"`.
- [ ] Test "a standing leaving Brute chases again when the Character comes to reachable ground" (the 004 re-engage test, after the stand).
- [ ] Implement: count `homeBlocked += dt` while blocked in `leave`; at `>= giveUpAfter` intent is IDLE. Run, commit.

### Task 2: Punch knockback (item 14, criterion 10)

**Files:** `src/sim/enemies/bruteTuning.ts` (`punchKnockbackSpeed`, `punchKnockbackLift`), `bruteActor.ts` (`strikePush(brute, player, facing): Vec3`), `combat.ts` (`stepBrute`). Test: `tests/knockback-respawn.test.ts`, `tests/combat.test.ts`.

- [ ] Test: `sim.knockback(strikePush(...))` on open ground carries the Character 6.4 to 9.6 m flat and its peak feet height is above the shockwave push's peak.
- [ ] Test: in `Combat`, a strike that hits throws the Character (events.knockedBack true) away from the Brute.
- [ ] Implement; tune the two numbers until the test passes (start 18 m/s, lift 8). Commit.

### Task 3: Leap logic, pure (items 3 to 7, criteria 3 to 5, 12)

**Files:** Create `src/sim/enemies/leap.ts`; `bruteTuning.ts` gains `leap: { minRange: 5, maxRange: 15, cooldown: 8, peak: 4.3, crouch: 0.3, maxRise: 4 }`. Test: `tests/brute-leap.test.ts`.

**Produces:**
- `leapWindowOk(selfFeet: Vec3, targetFeet: Vec3): boolean` (5 to 15 m flat, rise ≤ 4 m).
- `solveLeap(fromFeet: Vec3, toFeet: Vec3, dt: number): { velocity: Vec3; path: Vec3[] }`: vertical speed for the peak with the Brute's `jumpGravity`, flight steps found by stepping the same discrete update `BruteBody` uses, horizontal speed = flat distance / flight time. `path` is the feet points per step.
- Brain: modes `"crouching"` and `"leaping"`; `BrainState.leapCooldown`, kept across `initialBrain()` resets; `Perception.leapTarget: Vec3 | null` (feet spot with a clear path, or null), `Perception.playerOnHead: boolean`; `Intent.leap: Vec3 | null` (launch velocity on the take-off step).

- [ ] Tests: `solveLeap` lands within 0.3 m flat of the target for 6, 10, 15 m and for a 3 m drop and a 3 m rise; its peak is 4 to 5 m above take-off; the path's flat distance from the straight line is 0.
- [ ] Tests (brain): leaps only while chasing, grounded, cooldown ready and a target given; crouch 0.3 s then take-off; no leap under 5 m or over 15 m; target re-checked at take-off (Character came within 5 m: no leap, cooldown unspent); two take-offs at least 8 s apart; a leaving Brute never leaps; `leapTarget` null means walk and hop as 004.
- [ ] Implement, run, commit.

### Task 4: Leap in the body, pin, shockwave (items 5, 7 to 9, 2b check; criteria 1, 5, 6, 7)

**Files:** `bruteBody.ts` (`launch(velocity)`, leap flight ignores "blocked", `leapPathClear(path): boolean` by casting the Brute capsule at 0.9× radius between path points above the target height + 0.2 m, excluding itself and the Character; `onCharacter(): boolean`; `hold` while pinning); `bruteActor.ts` (target spot: the Character's feet, or the surface below it when it is airborne; returns `landedOnCharacter`); `simulation.ts` (`pin(seconds)`, `CharacterState.pinned`); `combat.ts` (pin, forced shockwave after 0.2 s, attacks blocked while pinned, pin cleared on Brute removal and Run over). Test: `tests/brute-leap-world.test.ts`.

- [ ] Tests in a real `Combat` with `pickSpawn` fixed: Character still 10 m away on open ground → crouch, leap, first touchdown within 1 m flat of its spot, peak 4 to 5 m; a Character dashing sideways after take-off is not landed on; a leap onto a standing Character pins it 0.2 s (position frozen, attacks ignored), then 10 HP once and a push, no overlap below −0.05 m; the Brute then stands on the ground where it was; a platform in the arc → no leap, it walks; pin ends when the Brute is removed; airborne Character → target is the surface below.
- [ ] Implement, run the full suite, commit.

### Task 5: Head: riding, notice, reach-up punch (items 10 to 12, criterion 9)

**Files:** `simulation.ts` (footing cast remembers the collider under the Character: `standingOn: number | null`; `carry(delta: Vec3)` moves the Character through its controller), `bruteBody.ts` (rider: own move computed with the Character filtered out, then `sim.carry(move)`), `brain.ts` (`onHead` timer, mode `"reachingUp"`, no jump or walk at a Character on its head, not counted as "trying"), `bruteActor.ts` (label "noticing", `reachUpPush`), `attacks.ts` (`punchTargets` height slack 0.1 m), `combat.ts`. Test: `tests/brute-head.test.ts`.

- [ ] Tests: Character lands on the head → no HP lost, no upward speed; for 1 s state is not "noticing"; then "noticing" for 0.6 s; then 25 HP and thrown off, away flat; jumping off during the wind-up → no HP lost; the rider moves with a walking Brute and rides a hop; punch from the head hits; slash from the head hits.
- [ ] Implement, run, commit.

### Task 6: Step-off and box-blocked shockwave (items 2, 13; criteria 2, 8)

**Files:** `bruteBody.ts` (on the Character's head and not leaping: slide sideways away at `BRUTE.speed`), `bruteActor.ts` (`shockwaveBlocked(landing, player, freeDistance)`), `combat.ts`. Tests: `tests/brute-overlap.test.ts`, `tests/brute-shockwave.test.ts`.

- [ ] Tests: step-off from the 3 m box onto the Character → no ring, no HP, not pinned; within 0.5 s the Brute's feet are on the ground and it does not overlap. Shockwave with a 3 m box on the line → nothing; with a 0.8 m step → 10 HP; a roof above the line → hits.
- [ ] Implement, run, commit.

### Task 7: F3 lines and poses (items 9, 16)

**Files:** `combat.ts` (`BruteView.feetHeight`), `combatReadout.ts` (`Brute feet height: <m> m (<bl> body lengths)`, `pinned: yes/no`), `bruteFigure.ts` (crouch pose), `combatView.ts` (Character pressed down while pinned). Tests: `tests/combat-readout.test.ts`.

- [ ] Tests for the two lines and the new state words. Screenshot for the poses. Commit.
