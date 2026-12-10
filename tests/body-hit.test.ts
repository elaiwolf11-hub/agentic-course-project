/** Spec 007c v6 reading 14 (v8: the path rule): when the feet beam's flight meets an Enemy head-on, and where it throws it. */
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
  it("meets one off to the side whose body still lies on the flight's path (v8, N3 A: no 45 degree limit)", () => {
    // 50 degrees off the flight, but only 0.92 m to the side: continued straight, the flight runs into it.
    const deg = (50 * Math.PI) / 180;
    expect(meetsHeadOn({ x: 0, y: 0, z: 0 }, AHEAD, brute(Math.sin(deg) * 1.2, -Math.cos(deg) * 1.2))).toBe(true);
  });
  it("misses one beside the path although the bodies are within reach", () => {
    expect(meetsHeadOn({ x: 0, y: 0, z: 0 }, AHEAD, brute(1.05, -0.4))).toBe(false);
  });
  it("misses one the flight moves away from, even with the bodies pressed together", () => {
    expect(meetsHeadOn({ x: 0, y: 0, z: 0 }, AHEAD, brute(0, 0.9))).toBe(false);
  });
  it("is measured in 3D: misses one just below a level flight, meets it when the flight dips toward it", () => {
    const above = { x: 0, y: 2, z: 0 };
    expect(meetsHeadOn(above, AHEAD, brute(0, -1.2))).toBe(false);
    const dip = { x: 0, y: -0.3, z: -Math.sqrt(1 - 0.09) };
    expect(meetsHeadOn(above, dip, brute(0, -1.2))).toBe(true);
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
