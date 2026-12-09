import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, FIXED_DT, OBSTACLES } from "../src/sim/config";
import type { Simulation } from "../src/sim/simulation";
import type { SimInput } from "../src/sim/input";
import { input, makeSim, run, YAW_PLUS_X } from "./helpers";

/** A test-time limit for the one slow test below (the default is 5 s). */
const SLOW_TEST_LIMIT_MS = 15_000;

/** Spec 002: a ground jump lifts the feet about 2.5 m, and the double jump adds the same again. */
const GROUND_JUMP = 2.5;
const TOLERANCE = 0.1;
/** The first obstacle sits straight ahead (-z) of the start: 6 x 6 m, 3 m tall, centred at z = -12. */
const BOX = OBSTACLES[0];
/** Spec 002 v2: a press up to 0.1 s after running off an edge still counts as a ground jump. */
const INSIDE_GRACE = 0.05;
const PAST_GRACE = 0.2;
const BOX_TOP_CENTRE_Y = BOX.height + BODY_HEIGHT / 2;

function feetHeight(sim: Simulation): number {
  return sim.state.position.y - BODY_HEIGHT / 2;
}

function onTopOfBox(sim: Simulation): boolean {
  const { x, y, z } = sim.state.position;
  const onTop = Math.abs(x - BOX.x) < BOX.width / 2 && Math.abs(z - BOX.z) < BOX.depth / 2;
  return onTop && sim.state.grounded && y > BOX_TOP_CENTRE_Y - 0.1;
}

async function standingSim(): Promise<Simulation> {
  const sim = await makeSim();
  run(sim, 0.2);
  return sim;
}

/** Steps until the Character starts falling (the top of the current jump), with `held` keys. */
function stepToApex(sim: Simulation, held: Partial<SimInput> = {}): void {
  for (let i = 0; i < 200 && sim.state.velocity.y > 0; i++) sim.step(input(held), FIXED_DT);
}

/** Steps for `seconds` with `held` keys and returns the highest feet height seen. */
function peakOver(sim: Simulation, seconds: number, held: Partial<SimInput> = {}): number {
  let peak = feetHeight(sim);
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) {
    sim.step(input(held), FIXED_DT);
    peak = Math.max(peak, feetHeight(sim));
  }
  return peak;
}

function press(sim: Simulation, held: Partial<SimInput> = {}): void {
  sim.step(input({ ...held, jump: true }), FIXED_DT);
}

/** Runs from the start toward the box, jumps, double jumps at the top, and lets go of forward above the box. */
function doubleJumpOntoBox(sim: Simulation): void {
  run(sim, 0.3, input({ forward: true }));
  press(sim, { forward: true });
  stepToApex(sim, { forward: true });
  press(sim, { forward: true });
  for (let i = 0; i < Math.round(3 / FIXED_DT) && sim.state.position.z > BOX.z; i++) sim.step(input({ forward: true }), FIXED_DT);
  run(sim, 1.5);
}

describe("superhuman jump (spec 002)", () => {
  it("lifts the feet about 2.5 m from standing", async () => {
    const sim = await standingSim();
    const start = feetHeight(sim);
    press(sim);
    const peak = peakOver(sim, 2) - start;
    expect(Math.abs(peak - GROUND_JUMP)).toBeLessThan(GROUND_JUMP * TOLERANCE);
  });

  it("reaches the same height while running", async () => {
    const sim = await standingSim();
    const running = { forward: true, yaw: YAW_PLUS_X };
    run(sim, 0.5, input(running));
    const start = feetHeight(sim);
    press(sim, running);
    const peak = peakOver(sim, 1.2, running) - start;
    expect(Math.abs(peak - GROUND_JUMP)).toBeLessThan(GROUND_JUMP * TOLERANCE);
  });

  it("double jumps at the top of a jump to about 5 m", async () => {
    const sim = await standingSim();
    const start = feetHeight(sim);
    press(sim);
    stepToApex(sim);
    press(sim);
    const peak = peakOver(sim, 2) - start;
    expect(Math.abs(peak - 2 * GROUND_JUMP)).toBeLessThan(2 * GROUND_JUMP * TOLERANCE);
  });

  it("ignores a third press in the air", async () => {
    const twice = await standingSim();
    press(twice);
    stepToApex(twice);
    press(twice);
    stepToApex(twice);
    twice.step(input(), FIXED_DT); // same timing as the third press below, without pressing
    const twicePeak = peakOver(twice, 3);

    const thrice = await standingSim();
    press(thrice);
    stepToApex(thrice);
    press(thrice);
    stepToApex(thrice);
    press(thrice);
    expect(peakOver(thrice, 3)).toBeCloseTo(twicePeak, 2);
  });

  it("gives the jump and double jump back after landing", async () => {
    const sim = await standingSim();
    const start = feetHeight(sim);
    press(sim);
    stepToApex(sim);
    press(sim);
    run(sim, 3);
    expect(sim.state.grounded).toBe(true);
    press(sim);
    stepToApex(sim);
    press(sim);
    const peak = peakOver(sim, 2) - start;
    expect(Math.abs(peak - 2 * GROUND_JUMP)).toBeLessThan(2 * GROUND_JUMP * TOLERANCE);
  });

  it("does not use up the double jump with a dash in the air", async () => {
    const sim = await standingSim();
    const start = feetHeight(sim);
    press(sim);
    stepToApex(sim);
    sim.step(input({ dash: true }), FIXED_DT);
    press(sim);
    expect(peakOver(sim, 2) - start).toBeGreaterThan(2 * GROUND_JUMP * (1 - TOLERANCE));
  });

  it("double jumps onto a 3 m box and stands on top", async () => {
    const sim = await standingSim();
    doubleJumpOntoBox(sim);
    expect(onTopOfBox(sim)).toBe(true);
  });

  it("cannot get onto the box with a single jump", async () => {
    const sim = await standingSim();
    run(sim, 0.3, input({ forward: true }));
    press(sim, { forward: true });
    let everOnTop = false;
    for (let i = 0; i < Math.round(2 / FIXED_DT); i++) {
      sim.step(input({ forward: true }), FIXED_DT);
      everOnTop = everOnTop || onTopOfBox(sim);
    }
    expect(everOnTop).toBe(false);
    // It did reach the box: it ends pressed against the near face, not short of it.
    expect(sim.state.position.z).toBeLessThan(BOX.z + BOX.depth / 2 + 0.5);
  });

  it("allows exactly one jump after walking off the box", async () => {
    const sim = await standingSim();
    doubleJumpOntoBox(sim);
    expect(onTopOfBox(sim)).toBe(true);
    for (let i = 0; i < Math.round(3 / FIXED_DT) && sim.state.grounded; i++) sim.step(input({ forward: true }), FIXED_DT);
    expect(sim.state.grounded).toBe(false);
    run(sim, PAST_GRACE); // spec 002 v2: after the grace window, a press is the air jump
    press(sim);
    expect(sim.state.velocity.y).toBeGreaterThan(0);
    stepToApex(sim);
    run(sim, 0.1);
    press(sim);
    expect(sim.state.velocity.y).toBeLessThan(0);
  });

  it("still gives a ground jump and the double jump when jump is pressed just after running off the box", async () => {
    const sim = await standingSim();
    doubleJumpOntoBox(sim);
    expect(onTopOfBox(sim)).toBe(true);
    for (let i = 0; i < Math.round(3 / FIXED_DT) && sim.state.grounded; i++) sim.step(input({ forward: true }), FIXED_DT);
    expect(sim.state.grounded).toBe(false);
    run(sim, INSIDE_GRACE, input({ forward: true }));
    press(sim, { forward: true });
    expect(sim.state.velocity.y).toBeGreaterThan(0);
    stepToApex(sim, { forward: true });
    press(sim, { forward: true });
    expect(sim.state.velocity.y).toBeGreaterThan(0); // the double jump was kept
  });

  // The user's ruling (007a-4 verify round 1, old check O1): 60 jumps take 0.6 s alone but up to 3 s in the
  // parallel suite, and passed the default 5 s limit on a loaded computer. Same check, a longer limit.
  it("never hangs on the side of a box below its top (tester verify run 1)", async () => {
    // Player's view: hold forward into the box, jump, then double jump at every possible moment
    // on the way down. Afterwards, with no keys, the Character must be on the ground or on top.
    const stuck: string[] = [];
    for (let wait = 20; wait < 80; wait++) {
      const sim = await makeSim();
      run(sim, 3, input({ forward: true }));
      press(sim, { forward: true });
      for (let i = 0; i < wait; i++) sim.step(input({ forward: true }), FIXED_DT);
      press(sim, { forward: true });
      run(sim, 1.5, input({ forward: true }));
      run(sim, 2.5);
      const feet = feetHeight(sim);
      if (feet > 0.1 && feet < BOX.height - 0.05) stuck.push(`wait ${wait}: feet ${feet.toFixed(2)} m`);
    }
    expect(stuck).toEqual([]);
  }, SLOW_TEST_LIMIT_MS);

  it("never rests on a box's top edge with its middle past the side (user playtest after run 31)", async () => {
    // Player's view: stand on the box, walk toward the near side, let go at many moments, wait.
    // The Character either stays on top with its middle over the box, or slides off to the ground.
    const perched: string[] = [];
    for (let walk = 0; walk < 90; walk += 2) {
      const sim = await standingSim();
      doubleJumpOntoBox(sim);
      run(sim, walk * FIXED_DT, input({ back: true }));
      run(sim, 2);
      const { z } = sim.state.position;
      const feet = feetHeight(sim);
      const middleOverBox = Math.abs(z - BOX.z) <= BOX.depth / 2;
      if (feet > 0.1 && !middleOverBox) perched.push(`walk ${walk}: feet ${feet.toFixed(2)} m, z ${z.toFixed(2)}`);
    }
    expect(perched).toEqual([]);
  });

  it("counts as standing whenever it rests still, even at the very edge of a box top", async () => {
    // Player's view: creep to the edge of the box top with short taps. After every tap, while the
    // Character is still up there, it must count as standing (so its next jump is a ground jump).
    const sim = await standingSim();
    doubleJumpOntoBox(sim);
    const nearEdge = BOX.z + BOX.depth / 2 - 1;
    for (let i = 0; i < 300 && sim.state.position.z < nearEdge; i++) sim.step(input({ back: true }), FIXED_DT);
    run(sim, 0.5);
    const notStanding: string[] = [];
    for (let t = 0; t < 80 && feetHeight(sim) > 0.1; t++) {
      sim.step(input({ back: true }), FIXED_DT);
      run(sim, 0.3);
      const before = feetHeight(sim);
      run(sim, 0.1);
      const resting = Math.abs(feetHeight(sim) - before) < 0.001; // not partway through falling off
      if (resting && feetHeight(sim) > 0.1 && !sim.state.grounded) notStanding.push(`tap ${t}: z ${sim.state.position.z.toFixed(3)}`);
    }
    expect(feetHeight(sim)).toBeLessThan(0.1); // it did creep off in the end
    expect(notStanding).toEqual([]);
  });
});
