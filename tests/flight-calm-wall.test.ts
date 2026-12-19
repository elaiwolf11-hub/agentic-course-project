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

/** The longest single step he makes back against the step before it, while he is held against a wall (metres). */
async function longestStepBack(yaw: number, keys: Partial<SimInput>): Promise<number> {
  const { jumpHeight, runSpeed, flight } = SPIRIT_WARRIOR.kit;
  const sim = await createSimulation({ jumpHeight, runSpeed, flight });
  for (let i = 0; i < 30; i++) sim.step(input({ yaw }), FIXED_DT);
  sim.step(input({ yaw, flight: true }), FIXED_DT);
  for (let i = 0; i < REACH_THE_WALL; i++) sim.step(input({ yaw, ...keys }), FIXED_DT);
  let longest = 0;
  let from = sim.state.position;
  let before = { x: 0, y: 0, z: 0 };
  for (let i = 0; i < WATCHED; i++) {
    sim.step(input({ yaw, ...keys }), FIXED_DT);
    const to = sim.state.position;
    const step = { x: to.x - from.x, y: to.y - from.y, z: to.z - from.z };
    if (step.x * before.x + step.y * before.y + step.z * before.z < 0) longest = Math.max(longest, Math.hypot(step.x, step.y, step.z));
    from = to;
    before = step;
  }
  return longest;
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

  it.each<[string, number, Partial<SimInput>]>([
    ["W looking down", 0.29, { forward: true, pitch: 1 }],
    ["W looking down", 0.82, { forward: true, pitch: 1 }],
    ["W looking down", 5.53, { forward: true, pitch: 1 }],
    ["Shift and W looking down", 3.43, { fast: true, forward: true, pitch: 1 }],
  ])("%s, yaw %f: no jolt back off the wall", async (_, yaw, keys) => {
    expect(await longestStepBack(yaw, keys)).toBeLessThan(0.01);
  });
});
