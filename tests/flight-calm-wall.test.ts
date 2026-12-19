import { describe, expect, it } from "vitest";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import { FIXED_DT, MOVING_SPEED } from "../src/sim/config";
import { createSimulation } from "../src/sim/simulation";
import type { SimInput } from "../src/sim/input";
import { input } from "./helpers";

/** Long enough to reach a wall from the middle of the Stage and settle against it, then 5 s to watch. */
const REACH_THE_WALL = 400;
const WATCHED = 300;

/** How often he changes between the hover and the fly look while he is held against a wall. */
async function looksChanged(yaw: number, keys: Partial<SimInput>): Promise<number> {
  const { jumpHeight, runSpeed, flight } = SPIRIT_WARRIOR.kit;
  const sim = await createSimulation({ jumpHeight, runSpeed, flight });
  sim.step(input({ yaw, flight: true }), FIXED_DT);
  for (let i = 0; i < REACH_THE_WALL; i++) sim.step(input({ yaw, ...keys }), FIXED_DT);
  const looks = Array.from({ length: WATCHED }, () => {
    sim.step(input({ yaw, ...keys }), FIXED_DT);
    const { x, z } = sim.state.velocity;
    return Math.hypot(x, z) > MOVING_SPEED;
  });
  return looks.filter((flies, i) => i > 0 && flies !== looks[i - 1]).length;
}

describe("spec 014: held against a wall in Flight he is calm, he does not flicker between hover and fly", () => {
  it.each<[string, number, Partial<SimInput>]>([
    ["W looking down", 0.03, { forward: true, pitch: 1 }],
    ["W looking down", 2.39, { forward: true, pitch: 1 }],
    ["W looking down", 3.17, { forward: true, pitch: 1 }],
    ["W looking down", 3.96, { forward: true, pitch: 1 }],
    ["W", 0.82, { forward: true }],
    ["W", 3.9, { forward: true }],
    ["Shift and W looking down", 0.4, { fast: true, forward: true, pitch: 1 }],
    ["Shift and W looking down", 5.1, { fast: true, forward: true, pitch: 1 }],
  ])("%s, yaw %f", async (_, yaw, keys) => {
    expect(await looksChanged(yaw, keys)).toBeLessThanOrEqual(3);
  });
});
