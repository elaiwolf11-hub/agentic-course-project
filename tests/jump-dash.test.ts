import { describe, expect, it } from "vitest";
import {
  BODY_HEIGHT,
  CHARACTER_RADIUS,
  DASH_CHARGES,
  DASH_DURATION,
  DASH_MULTIPLIER,
  DASH_REFILL_TIME,
  FIXED_DT,
  JUMP_HEIGHT,
  OBSTACLES,
  RUN_SPEED,
  STAGE_HALF_SIZE,
} from "../src/sim/config";
import type { Simulation } from "../src/sim/simulation";
import { horizontalSpeed, input, makeSim, run, YAW_PLUS_X } from "./helpers";

const GROUND_Y = BODY_HEIGHT / 2;
const DASH_SPEED = RUN_SPEED * DASH_MULTIPLIER;

/** Presses jump once, then idles for `seconds` while tracking the peak height. */
function jumpAndTrackPeak(sim: Simulation, seconds: number, airbornePresses: boolean): number {
  let peak = sim.state.position.y;
  sim.step(input({ jump: true }), FIXED_DT);
  const steps = Math.round(seconds / FIXED_DT);
  for (let i = 0; i < steps; i++) {
    const press = airbornePresses && !sim.state.grounded;
    sim.step(input({ jump: press }), FIXED_DT);
    peak = Math.max(peak, sim.state.position.y);
  }
  return peak;
}

describe("jump", () => {
  it("lifts the Character off the ground and lands it again", async () => {
    const sim = await makeSim();
    run(sim, 0.2, input());
    expect(sim.state.grounded).toBe(true);
    expect(sim.state.position.y).toBeCloseTo(GROUND_Y, 1);

    const peak = jumpAndTrackPeak(sim, 2, false);
    expect(peak).toBeGreaterThan(GROUND_Y + 0.5);
    expect(sim.state.grounded).toBe(true);
    expect(sim.state.position.y).toBeCloseTo(GROUND_Y, 1);
  });

  it("does nothing when pressed in mid-air (no double jump)", async () => {
    const single = await makeSim();
    run(single, 0.2, input());
    const singlePeak = jumpAndTrackPeak(single, 2, false);

    const spammed = await makeSim();
    run(spammed, 0.2, input());
    const spammedPeak = jumpAndTrackPeak(spammed, 2, true);

    expect(spammedPeak).toBeCloseTo(singlePeak, 2);
  });

  it("works while running", async () => {
    const sim = await makeSim();
    run(sim, 0.5, input({ forward: true, yaw: YAW_PLUS_X }));
    sim.step(input({ forward: true, yaw: YAW_PLUS_X, jump: true }), FIXED_DT);
    run(sim, 0.2, input({ forward: true, yaw: YAW_PLUS_X }));
    expect(sim.state.grounded).toBe(false);
    expect(sim.state.position.y).toBeGreaterThan(GROUND_Y + 0.3);
  });

  it("reaches full height while pressed against an obstacle", async () => {
    // Player's view: run into the box ahead of the start, keep holding forward, jump.
    const sim = await makeSim();
    run(sim, 3, input({ forward: true }));
    let peak = sim.state.position.y;
    sim.step(input({ forward: true, jump: true }), FIXED_DT);
    for (let i = 0; i < Math.round(1.5 / FIXED_DT); i++) {
      sim.step(input({ forward: true }), FIXED_DT);
      peak = Math.max(peak, sim.state.position.y);
    }
    expect(peak - GROUND_Y).toBeGreaterThan(JUMP_HEIGHT * 0.9);
  });
});

describe("dash", () => {
  it("is about 3x run speed for about 0.2 s and uses one charge", async () => {
    const sim = await makeSim();
    expect(sim.state.dashCharges).toBe(DASH_CHARGES);
    sim.step(input({ forward: true, dash: true }), FIXED_DT);
    expect(sim.state.dashCharges).toBe(DASH_CHARGES - 1);

    let dashSteps = 1;
    let topSpeed = horizontalSpeed(sim);
    while (sim.state.dashing && dashSteps < 120) {
      sim.step(input({ forward: true }), FIXED_DT);
      if (sim.state.dashing) dashSteps++;
      topSpeed = Math.max(topSpeed, horizontalSpeed(sim));
    }
    expect(topSpeed).toBeGreaterThan(DASH_SPEED * 0.9);
    expect(topSpeed).toBeLessThan(DASH_SPEED * 1.1);
    expect(dashSteps * FIXED_DT).toBeGreaterThan(DASH_DURATION * 0.8);
    expect(dashSteps * FIXED_DT).toBeLessThan(DASH_DURATION * 1.2);
  });

  it("goes in the moving direction, or camera-forward when standing still", async () => {
    const moving = await makeSim();
    run(moving, 0.3, input({ right: true }));
    moving.step(input({ right: true, dash: true }), FIXED_DT);
    expect(moving.state.velocity.x).toBeGreaterThan(DASH_SPEED * 0.8);

    const still = await makeSim();
    still.step(input({ dash: true, yaw: YAW_PLUS_X }), FIXED_DT);
    expect(still.state.velocity.x).toBeGreaterThan(DASH_SPEED * 0.8);
    expect(still.state.dashCharges).toBe(DASH_CHARGES - 1);
  });

  it("allows 2 dashes, ignores the third until a charge refills (~2 s), then works again", async () => {
    const sim = await makeSim();
    const dashInput = input({ forward: true, dash: true });
    const hold = input({ forward: true });

    sim.step(dashInput, FIXED_DT);
    run(sim, DASH_DURATION + 0.1, hold);
    sim.step(dashInput, FIXED_DT);
    run(sim, DASH_DURATION + 0.1, hold);
    expect(sim.state.dashCharges).toBe(0);

    sim.step(dashInput, FIXED_DT); // third press, no charge
    expect(sim.state.dashing).toBe(false);
    expect(horizontalSpeed(sim)).toBeLessThan(RUN_SPEED * 1.1);
    expect(sim.state.dashCharges).toBe(0);

    // Well before 2 s after the first dash, no charge has refilled.
    run(sim, 0.5, hold);
    expect(sim.state.dashCharges).toBe(0);

    // t is now about 1.1 s. The first charge (used at t = 0) is back about 2 s after it was spent;
    // the second (used at about 0.3 s) is not back yet.
    run(sim, 1, hold);
    expect(sim.state.dashCharges).toBe(1);
    sim.step(dashInput, FIXED_DT);
    expect(sim.state.dashing).toBe(true);
    expect(sim.state.dashCharges).toBe(0);
  });

  it("refills each charge on its own, about 2 s after it was used (spec v6)", async () => {
    const sim = await makeSim();
    const SECOND_DASH_DELAY = 1;
    const MARGIN = 0.1;
    sim.step(input({ forward: true, dash: true }), FIXED_DT); // first dash at t = 0
    run(sim, SECOND_DASH_DELAY - FIXED_DT, input({ forward: true }));
    sim.step(input({ forward: true, dash: true }), FIXED_DT); // second dash at t = 1 s
    expect(sim.state.dashCharges).toBe(0);
    run(sim, DASH_REFILL_TIME - SECOND_DASH_DELAY - MARGIN, input()); // t = 1.9 s
    expect(sim.state.dashCharges).toBe(0);
    run(sim, 2 * MARGIN, input()); // t = 2.1 s: the first charge is back
    expect(sim.state.dashCharges).toBe(1);
    run(sim, SECOND_DASH_DELAY - 2 * MARGIN, input()); // t = 2.9 s
    expect(sim.state.dashCharges).toBe(1);
    run(sim, 2 * MARGIN, input()); // t = 3.1 s: the second charge is back too
    expect(sim.state.dashCharges).toBe(DASH_CHARGES);
    run(sim, DASH_REFILL_TIME * 2, input());
    expect(sim.state.dashCharges).toBe(DASH_CHARGES);
  });
});

describe("jumping and dashing into edges and obstacles", () => {
  const limit = STAGE_HALF_SIZE - CHARACTER_RADIUS + 0.02;

  /** Presses `action` every 0.25 s while holding forward, for `seconds`. */
  function runWithRepeatedPress(sim: Simulation, seconds: number, action: "jump" | "dash", yaw: number): void {
    const held = input({ forward: true, yaw });
    const steps = Math.round(seconds / FIXED_DT);
    const every = Math.round(0.25 / FIXED_DT);
    for (let i = 0; i < steps; i++) {
      sim.step(i % every === 0 ? { ...held, [action]: true } : held, FIXED_DT);
    }
  }

  it.each(["jump", "dash"] as const)("%s into the Stage edge leaves the Character inside the Stage", async (action) => {
    const sim = await makeSim({ start: { x: 38, z: 40 } });
    runWithRepeatedPress(sim, 6, action, YAW_PLUS_X);
    expect(Math.abs(sim.state.position.x)).toBeLessThanOrEqual(limit);
    expect(Math.abs(sim.state.position.z)).toBeLessThanOrEqual(limit);
    expect(sim.state.position.x).toBeGreaterThan(STAGE_HALF_SIZE - 1.5);
  });

  it.each(["jump", "dash"] as const)("%s into an obstacle leaves the Character outside the obstacle", async (action) => {
    const sim = await makeSim();
    const o = OBSTACLES[0];
    runWithRepeatedPress(sim, 6, action, 0);
    const { x, y, z } = sim.state.position;
    const inFootprint =
      Math.abs(x - o.x) < o.width / 2 + CHARACTER_RADIUS - 0.05 &&
      Math.abs(z - o.z) < o.depth / 2 + CHARACTER_RADIUS - 0.05;
    expect(inFootprint && y < o.height).toBe(false);
    expect(z).toBeGreaterThan(o.z + o.depth / 2); // still on the near side
  });
});
