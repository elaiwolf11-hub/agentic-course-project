import { describe, expect, it } from "vitest";
import { PUNCH_COOLDOWN, SLASH_COOLDOWN, SLASH_RANGE } from "../src/sim/combatConfig";
import {
  launchSlash,
  punchTargets,
  rayHitsTarget,
  readyCooldowns,
  stepSlash,
  tickCooldowns,
  tryAttack,
  type ObstacleDistance,
  type Target,
} from "../src/sim/attacks";

const NO_OBSTACLE: ObstacleDistance = (_from, _dir, max) => max;

/** A Brute-sized target standing on the ground at (x, z). */
function brute(x: number, z: number, id = 1): Target {
  return { id, position: { x, y: 1.44, z }, radius: 0.64, halfHeight: 1.44 };
}

const CHARACTER_CENTRE = { x: 0, y: 0.9, z: 0 };
const FACING_MINUS_Z = { x: 0, z: -1 };

describe("cooldowns (spec 004 item 3)", () => {
  it("a punch during its cooldown does nothing, and works again after it", () => {
    const first = tryAttack(readyCooldowns(), "punch");
    expect(first.fired).toBe(true);
    const tooSoon = tryAttack(tickCooldowns(first.cooldowns, PUNCH_COOLDOWN - 0.05), "punch");
    expect(tooSoon.fired).toBe(false);
    const later = tryAttack(tickCooldowns(first.cooldowns, PUNCH_COOLDOWN + 0.01), "punch");
    expect(later.fired).toBe(true);
  });

  it("the slash has its own 1.5 s cooldown, separate from the punch", () => {
    const slashed = tryAttack(readyCooldowns(), "slash");
    expect(slashed.fired).toBe(true);
    expect(tryAttack(tickCooldowns(slashed.cooldowns, 1.4), "slash").fired).toBe(false);
    expect(tryAttack(slashed.cooldowns, "punch").fired).toBe(true);
    expect(tryAttack(tickCooldowns(slashed.cooldowns, SLASH_COOLDOWN + 0.01), "slash").fired).toBe(true);
  });
});

describe("punch reach (spec 004 item 1, criterion 1)", () => {
  it("hits a Brute whose centre is 1.5 m in front", () => {
    expect(punchTargets(CHARACTER_CENTRE, FACING_MINUS_Z, [brute(0, -1.5)])).toEqual([1]);
  });

  it("misses a Brute whose centre is 2.5 m in front", () => {
    expect(punchTargets(CHARACTER_CENTRE, FACING_MINUS_Z, [brute(0, -2.5)])).toEqual([]);
  });

  it("misses a Brute behind the Character", () => {
    expect(punchTargets(CHARACTER_CENTRE, FACING_MINUS_Z, [brute(0, 1.5)])).toEqual([]);
  });

  it("hits every Enemy in reach", () => {
    expect(punchTargets(CHARACTER_CENTRE, FACING_MINUS_Z, [brute(0.5, -1.4, 1), brute(-0.5, -1.4, 2)])).toEqual([1, 2]);
  });

  it("misses a Brute far above (no height overlap)", () => {
    const high = { ...brute(0, -1.2), position: { x: 0, y: 6, z: -1.2 } };
    expect(punchTargets(CHARACTER_CENTRE, FACING_MINUS_Z, [high])).toEqual([]);
  });
});

describe("ray against an Enemy body", () => {
  it("finds the distance to the body's surface along a straight ray", () => {
    const hit = rayHitsTarget({ x: 0, y: 1.3, z: 0 }, { x: 0, y: 0, z: -1 }, 30, brute(0, -10), 0);
    expect(hit).toBeCloseTo(10 - 0.64, 5);
  });

  it("returns null for a ray that passes beside the body or stops short", () => {
    expect(rayHitsTarget({ x: 0, y: 1.3, z: 0 }, { x: 0, y: 0, z: -1 }, 30, brute(3, -10), 0)).toBeNull();
    expect(rayHitsTarget({ x: 0, y: 1.3, z: 0 }, { x: 0, y: 0, z: -1 }, 5, brute(0, -10), 0)).toBeNull();
  });

  it("returns null for a ray that passes over the head", () => {
    expect(rayHitsTarget({ x: 0, y: 4, z: 0 }, { x: 0, y: 0, z: -1 }, 30, brute(0, -10), 0)).toBeNull();
  });
});

describe("ranged slash (spec 004 item 2, criterion 2)", () => {
  function fly(targets: readonly Target[], obstacle: ObstacleDistance = NO_OBSTACLE): number | null {
    let slash = launchSlash({ x: 0, y: 1.3, z: 0 }, { x: 0, y: 0, z: -1 });
    for (let i = 0; i < 200; i++) {
      const result = stepSlash(slash, 1 / 60, targets, obstacle);
      if (result.hitId !== null) {
        expect(result.slash).toBeNull(); // it stops where it hits
        return result.hitId;
      }
      if (!result.slash) return null;
      slash = result.slash;
    }
    throw new Error("the slash never ended");
  }

  it("hits the first Brute in its path within 20 m and stops there", () => {
    expect(fly([brute(0, -12)])).toBe(1);
  });

  it("stops at the first of two Brutes", () => {
    expect(fly([brute(0, -15, 2), brute(0, -8, 1)])).toBe(1);
  });

  it("does nothing to a Brute beyond 20 m", () => {
    expect(SLASH_RANGE).toBe(20);
    expect(fly([brute(0, -25)])).toBeNull();
  });

  it("reports where it hit: on the Brute's body (grown by the crescent's size), not where the step began", () => {
    let slash = launchSlash({ x: 0, y: 1.3, z: 0 }, { x: 0, y: 0, z: -1 });
    for (let i = 0; i < 200; i++) {
      const result = stepSlash(slash, 1 / 60, [brute(0, -12)], NO_OBSTACLE);
      if (result.hitId !== null) {
        expect(result.hitAt).not.toBeNull();
        expect(result.hitAt!.z).toBeCloseTo(-12 + 0.64 + 0.3, 5);
        return;
      }
      expect(result.hitAt).toBeNull();
      slash = result.slash!;
    }
    throw new Error("the slash never hit");
  });

  it("stops at an obstacle in front of the Brute", () => {
    const wallAtMinus5: ObstacleDistance = (from, _dir, max) => Math.min(max, Math.max(0, from.z + 5));
    expect(fly([brute(0, -12)], wallAtMinus5)).toBeNull();
  });
});
