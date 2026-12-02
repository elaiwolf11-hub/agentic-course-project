import { describe, expect, it } from "vitest";
import { CHARACTER_RADIUS, OBSTACLES, STAGE_HALF_SIZE } from "../src/sim/config";
import { input, makeSim, run, YAW_PLUS_X } from "./helpers";
import type { Simulation } from "../src/sim/simulation";

const EPS = 0.02;
const INNER_LIMIT = STAGE_HALF_SIZE - CHARACTER_RADIUS + EPS;

function expectInsideStage(sim: Simulation): void {
  const { x, z } = sim.state.position;
  expect(Math.abs(x)).toBeLessThanOrEqual(INNER_LIMIT);
  expect(Math.abs(z)).toBeLessThanOrEqual(INNER_LIMIT);
}

/** The Character's body must never overlap an obstacle box (checked with a small margin). */
function expectOutsideObstacles(sim: Simulation): void {
  const { x, y, z } = sim.state.position;
  for (const o of OBSTACLES) {
    const insideFootprint =
      Math.abs(x - o.x) < o.width / 2 + CHARACTER_RADIUS - 0.05 &&
      Math.abs(z - o.z) < o.depth / 2 + CHARACTER_RADIUS - 0.05;
    const belowTop = y < o.height;
    expect(insideFootprint && belowTop, `inside obstacle at (${o.x}, ${o.z})`).toBe(false);
  }
}

// The first obstacle sits straight ahead of the start (camera yaw 0 looks along -z).
const AHEAD = OBSTACLES[0];

describe("walking into the Stage edge", () => {
  it.each([
    ["+x", YAW_PLUS_X, { forward: true }],
    ["-x", Math.PI / 2, { forward: true }],
    ["+z", 0, { back: true }],
  ])("stays inside the Stage after running %s for 5 s", async (_name, yaw, keys) => {
    const sim = await makeSim({ start: { x: 0, z: 40 } });
    run(sim, 5, input({ ...keys, yaw }));
    expectInsideStage(sim);
    // It really reached the edge instead of stopping for another reason.
    const { x, z } = sim.state.position;
    expect(Math.max(Math.abs(x), Math.abs(z))).toBeGreaterThan(STAGE_HALF_SIZE - 1.5);
  });
});

describe("walking into an obstacle", () => {
  it("stays outside the obstacle after pushing against it for 5 s", async () => {
    const sim = await makeSim();
    run(sim, 5, input({ forward: true }));
    expectOutsideObstacles(sim);
    // It got to the obstacle's near face.
    const nearFace = AHEAD.z + AHEAD.depth / 2;
    expect(sim.state.position.z).toBeGreaterThan(nearFace);
    expect(sim.state.position.z).toBeLessThan(nearFace + CHARACTER_RADIUS + 0.5);
  });
});
