import { describe, expect, it } from "vitest";
import { BODY_HEIGHT } from "../src/sim/config";
import type { Vec3 } from "../src/sim/attacks";
import { shockwaveBlocked } from "../src/sim/enemies/bruteActor";
import { BRUTE } from "../src/sim/enemies/bruteTuning";
import { makeSim } from "./helpers";

/** The Brute's centre when its feet are at `feetY`. */
const bruteAt = (x: number, feetY: number, z: number): Vec3 => ({ x, y: feetY + BRUTE.height / 2, z });
/** The Character's centre (its waist) when its feet are at `feetY`. */
const characterAt = (x: number, feetY: number, z: number): Vec3 => ({ x, y: feetY + BODY_HEIGHT / 2, z });

describe("a box blocks the shockwave (spec 005 item 13, criterion 8)", () => {
  it("a 3 m box corner between the landing and the Character: blocked", async () => {
    // The first box spans x -3..3, z -15..-9. The line from the landing to the Character cuts its corner.
    const sim = await makeSim();
    const free = sim.freeDistance.bind(sim);
    expect(shockwaveBlocked(bruteAt(3.8, 0, -10.2), characterAt(2.2, 0, -8.5), free)).toBe(true);
  });

  it("open ground between them: not blocked", async () => {
    const sim = await makeSim();
    const free = sim.freeDistance.bind(sim);
    expect(shockwaveBlocked(bruteAt(10, 0, 10), characterAt(12, 0, 11), free)).toBe(false);
  });

  it("the line runs from 1 m above the landing feet to the Character's waist", () => {
    const calls: Array<{ from: Vec3; to: Vec3 }> = [];
    const record = (from: Vec3, direction: Vec3, max: number): number => {
      calls.push({ from, to: { x: from.x + direction.x * max, y: from.y + direction.y * max, z: from.z + direction.z * max } });
      return max;
    };
    const player = characterAt(2, 0, 1);
    shockwaveBlocked(bruteAt(0, 0, 0), player, record);
    expect(calls).toHaveLength(1);
    expect(calls[0].from.y).toBeCloseTo(1, 9);
    expect(calls[0].to.x).toBeCloseTo(player.x, 9);
    expect(calls[0].to.y).toBeCloseTo(player.y, 9);
    expect(calls[0].to.z).toBeCloseTo(player.z, 9);
  });

  it("so a low step (under about 1 m) under the line does not block it, and a roof above it does not either", () => {
    // Fake Stage: something fills every height below `floorTop` or above `roofBottom`; the line stays between.
    const between = (floorTop: number, roofBottom: number) => (from: Vec3, direction: Vec3, max: number): number => {
      const endY = from.y + direction.y * max;
      const low = Math.min(from.y, endY);
      const high = Math.max(from.y, endY);
      return low <= floorTop || high >= roofBottom ? 0 : max;
    };
    const landing = bruteAt(0, 0, 0);
    const player = characterAt(2.5, 0, 0);
    expect(shockwaveBlocked(landing, player, between(0.8, 3))).toBe(false);
    expect(shockwaveBlocked(landing, player, between(0.95, 3))).toBe(true);
  });
});
