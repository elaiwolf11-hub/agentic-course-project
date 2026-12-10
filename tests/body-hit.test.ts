/** Spec 007c v6 reading 14: when the feet beam's flight meets an Enemy head-on, and where it throws it. */
import { describe, expect, it } from "vitest";
import { bodyHitIds, bodyHitThrow, meetsHeadOn } from "../src/sim/bodyHit";
import type { Target } from "../src/sim/attacks";

const AHEAD = { x: 0, y: 0, z: -1 };
const brute = (x: number, z: number, y = 0): Target => ({ id: 1, position: { x, y, z }, radius: 0.6, halfHeight: 1 });

describe("the body hit's touch and front", () => {
  it("meets an Enemy right in front, touching", () => {
    expect(meetsHeadOn({ x: 0, y: 0, z: 0 }, AHEAD, brute(0, -1.2))).toBe(true);
  });
  it("misses one in front but still a metre away", () => {
    expect(meetsHeadOn({ x: 0, y: 0, z: 0 }, AHEAD, brute(0, -2.3))).toBe(false);
  });
  it("misses one touching from the side", () => {
    expect(meetsHeadOn({ x: 0, y: 0, z: 0 }, AHEAD, brute(1.1, -0.2))).toBe(false);
  });
  it("misses one touching from behind", () => {
    expect(meetsHeadOn({ x: 0, y: 0, z: 0 }, AHEAD, brute(0, 1.2))).toBe(false);
  });
  it("meets one 30 degrees off the flight, not one 60 degrees off", () => {
    const at = (deg: number) => brute(Math.sin((deg * Math.PI) / 180) * 1.2, -Math.cos((deg * Math.PI) / 180) * 1.2);
    expect(meetsHeadOn({ x: 0, y: 0, z: 0 }, AHEAD, at(30))).toBe(true);
    expect(meetsHeadOn({ x: 0, y: 0, z: 0 }, AHEAD, at(60))).toBe(false);
  });
  it("hits each Enemy once per press", () => {
    const t = brute(0, -1.2);
    expect(bodyHitIds({ x: 0, y: 0, z: 0 }, AHEAD, [t], new Set())).toEqual([1]);
    expect(bodyHitIds({ x: 0, y: 0, z: 0 }, AHEAD, [t], new Set([1]))).toEqual([]);
  });
  it("throws along the flight on the ground, away from the body when flying straight up", () => {
    const up = { x: 0.6, y: 0.8, z: 0 };
    expect(bodyHitThrow({ x: 0, y: 0, z: 0 }, up, brute(0, -1))).toEqual({ x: 1, z: 0 });
    const t = bodyHitThrow({ x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, brute(0, -1, 2));
    expect(t.x).toBeCloseTo(0, 9);
    expect(t.z).toBeCloseTo(-1, 9);
  });
});
