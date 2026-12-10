/**
 * Spec 007d v2: the body hit lands when the bodies touch (behaviour 2, reading 5), follows the angle of the hit like
 * one ball striking another (behaviour 1, readings 1-4), and its damage and throw scale with Spirit Warrior's speed
 * (readings 7-8). These replace 007c's path rule and its fixed 25 HP and 14 m.
 */
import { describe, expect, it } from "vitest";
import { bodyHitDamage, bodyHitIds, bodyHitThrow, meetsHeadOn } from "../src/sim/bodyHit";
import { beamSpeed } from "../src/sim/feetBeam";
import { KNOCK_LIFT } from "../src/sim/enemies/knock";
import type { Target } from "../src/sim/attacks";

const AHEAD = { x: 0, y: 0, z: -1 };
const ORIGIN = { x: 0, y: 0, z: 0 };
const brute = (x: number, z: number, y = 0): Target => ({ id: 1, position: { x, y, z }, radius: 0.6, halfHeight: 1 });
const ninja = (x: number, z: number, y = 0): Target => ({ id: 2, position: { x, y, z }, radius: 0.4, halfHeight: 0.9 });
const unit = (x: number, y: number, z: number) => {
  const l = Math.hypot(x, y, z);
  return { x: x / l, y: y / l, z: z / l };
};

describe("the body hit lands when the bodies touch (007d behaviour 2)", () => {
  it("meets an Enemy right in front, touching", () => {
    expect(meetsHeadOn(ORIGIN, AHEAD, brute(0, -1.2))).toBe(true);
  });
  it("misses one in front but still a metre away", () => {
    expect(meetsHeadOn(ORIGIN, AHEAD, brute(0, -2.3))).toBe(false);
  });
  it("meets one whose side the flight clips on its way past", () => {
    expect(meetsHeadOn(ORIGIN, AHEAD, brute(1.05, -0.4))).toBe(true);
  });
  it("misses one the flight passes beside without touching", () => {
    expect(meetsHeadOn(ORIGIN, AHEAD, brute(1.4, -0.2))).toBe(false);
  });
  it("misses one behind, or one it is flying away from, even with the bodies pressed together", () => {
    expect(meetsHeadOn(ORIGIN, AHEAD, brute(0, 1.2))).toBe(false);
    expect(meetsHeadOn(ORIGIN, AHEAD, brute(0, 0.9))).toBe(false);
  });
  it("meets a Ninja from slightly high, the bodies touching only at the top of its head (007c ruling R4)", () => {
    expect(meetsHeadOn({ x: 0, y: 1.85, z: 0.3 }, AHEAD, ninja(0, 0))).toBe(true);
  });
  it("misses a Ninja the flight passes clearly over", () => {
    expect(meetsHeadOn({ x: 0, y: 2.4, z: 0.3 }, AHEAD, ninja(0, 0))).toBe(false);
  });
  it("hits each Enemy once per press", () => {
    const t = brute(0, -1.2);
    expect(bodyHitIds(ORIGIN, AHEAD, [t], new Set())).toEqual([1]);
    expect(bodyHitIds(ORIGIN, AHEAD, [t], new Set([1]))).toEqual([]);
  });
});

describe("the throw follows the angle (007d behaviour 1)", () => {
  it("a square, level hit at 20 m/s throws straight along the flight, 14 m, with the usual hop", () => {
    const t = bodyHitThrow(ORIGIN, AHEAD, brute(0, -1.2), 20);
    expect(t.away.x).toBeCloseTo(0, 9);
    expect(t.away.z).toBeCloseTo(-1, 9);
    expect(t.distance).toBeCloseTo(14, 6);
    expect(t.lift).toBeCloseTo(KNOCK_LIFT, 6);
  });
  it("a hit on its left side throws it off to the right of the flight, and less far", () => {
    const t = bodyHitThrow(ORIGIN, AHEAD, brute(0.8, -0.8), 20);
    expect(t.away.x).toBeGreaterThan(0.5);
    expect(t.distance).toBeLessThan(14 * 0.8);
    expect(t.distance).toBeGreaterThan(0);
  });
  it("the more glancing the hit, the shorter the throw", () => {
    const square = bodyHitThrow(ORIGIN, AHEAD, brute(0, -1.2), 20).distance;
    const half = bodyHitThrow(ORIGIN, AHEAD, brute(0.6, -1), 20).distance;
    const edge = bodyHitThrow(ORIGIN, AHEAD, brute(1.0, -0.5), 20).distance;
    expect(half).toBeLessThan(square);
    expect(edge).toBeLessThan(half);
  });
  it("flying up into it at 45 degrees throws it up, higher than a level hit, along the flight's ground line", () => {
    const up = unit(0, 1, -1);
    const t = bodyHitThrow(ORIGIN, up, brute(0, -0.9, 0.9), 20);
    expect(t.lift).toBeGreaterThan(KNOCK_LIFT + 3);
    expect(t.away.z).toBeCloseTo(-1, 6);
    expect(t.distance).toBeLessThan(14);
  });
  it("flying down onto it at 45 degrees drives it into the ground: no hop, and a shorter slide", () => {
    const down = unit(0, -1, -1);
    const t = bodyHitThrow({ x: 0, y: 1.6, z: 0 }, down, brute(0, -1.2, 0), 20);
    expect(t.lift).toBe(0);
    expect(t.distance).toBeLessThan(14 * 0.8);
    expect(t.away.z).toBeCloseTo(-1, 6);
  });
  it("straight down onto it, it stays where it is", () => {
    const t = bodyHitThrow({ x: 0, y: 2.2, z: 0 }, { x: 0, y: -1, z: 0 }, brute(0, 0, 0), 20);
    expect(t.distance).toBeCloseTo(0, 6);
    expect(t.lift).toBe(0);
  });
});

describe("speed counts (007d v2, readings 7-8)", () => {
  it("the push builds evenly from 10 to 30 m/s over 1.5 s held, then stays at the top", () => {
    expect(beamSpeed(0)).toBeCloseTo(10, 9);
    expect(beamSpeed(0.75)).toBeCloseTo(20, 9);
    expect(beamSpeed(1.5)).toBeCloseTo(30, 9);
    expect(beamSpeed(4)).toBeCloseTo(30, 9);
  });
  it("the throw scales with the speed at the hit: 7 m at 10 m/s, 21 m at 30 m/s", () => {
    expect(bodyHitThrow(ORIGIN, AHEAD, brute(0, -1.2), 10).distance).toBeCloseTo(7, 6);
    expect(bodyHitThrow(ORIGIN, AHEAD, brute(0, -1.2), 30).distance).toBeCloseTo(21, 6);
  });
  it("the damage scales with the speed, rounded to whole HP, 25 at 20 m/s, never below 1", () => {
    expect(bodyHitDamage(20)).toBe(25);
    expect(bodyHitDamage(30)).toBe(38);
    expect(bodyHitDamage(10)).toBe(13);
    expect(bodyHitDamage(0)).toBe(1);
  });
});
