/** Spec 007c behaviour 1: Spirit Warrior runs faster and its dash scales with it; the Test Character keeps its own. */
import { describe, expect, it } from "vitest";
import { DASH_MULTIPLIER, FIXED_DT, RUN_SPEED } from "../src/sim/config";
import { SPIRIT_WARRIOR, TEST_CHARACTER, type CharacterChoice } from "../src/sim/characters";
import type { Simulation } from "../src/sim/simulation";
import { horizontalSpeed, input, makeSim, run } from "./helpers";

async function simFor(choice: CharacterChoice): Promise<Simulation> {
  const sim = await makeSim({ jumpHeight: choice.kit.jumpHeight, runSpeed: choice.kit.runSpeed });
  run(sim, 0.2, input());
  return sim;
}

/** Runs toward +z, where the Stage is open. Holds a move key long enough to reach top speed and returns that speed. */
function topRunSpeed(sim: Simulation): number {
  run(sim, 0.4, input({ back: true }));
  return horizontalSpeed(sim);
}

/** The top speed during one dash, and the speed a moment after it ends with the key still held. */
function dashSpeeds(sim: Simulation): { dash: number; after: number } {
  sim.step(input({ back: true, dash: true }), FIXED_DT);
  let dash = horizontalSpeed(sim);
  while (sim.state.dashing) {
    sim.step(input({ back: true }), FIXED_DT);
    dash = Math.max(dash, horizontalSpeed(sim));
  }
  run(sim, 0.05, input({ back: true }));
  return { dash, after: horizontalSpeed(sim) };
}

describe("Spirit Warrior's faster run (spec 007c criterion 1)", () => {
  it("runs clearly faster than the regular run", async () => {
    const spirit = topRunSpeed(await simFor(SPIRIT_WARRIOR));
    expect(spirit).toBeGreaterThan(RUN_SPEED * 1.2);
    expect(spirit).toBeCloseTo(SPIRIT_WARRIOR.kit.runSpeed, 3);
  });

  it("dashes at the multiplier of its own run speed, and keeps its own run speed after the dash (reading 1)", async () => {
    const sim = await simFor(SPIRIT_WARRIOR);
    run(sim, 0.4, input({ back: true }));
    const { dash, after } = dashSpeeds(sim);
    expect(dash).toBeCloseTo(SPIRIT_WARRIOR.kit.runSpeed * DASH_MULTIPLIER, 3);
    expect(after).toBeCloseTo(SPIRIT_WARRIOR.kit.runSpeed, 3);
  });

  it("reaches its top speed about as quickly as the regular run does", async () => {
    const spirit = await simFor(SPIRIT_WARRIOR);
    run(spirit, 0.15 + FIXED_DT, input({ back: true }));
    expect(horizontalSpeed(spirit)).toBeCloseTo(SPIRIT_WARRIOR.kit.runSpeed, 3);
  });
});

describe("the Test Character's run (spec 007c criteria 1 and 7)", () => {
  it("keeps exactly today's run speed and dash", async () => {
    expect(TEST_CHARACTER.kit.runSpeed).toBe(RUN_SPEED);
    const sim = await simFor(TEST_CHARACTER);
    expect(topRunSpeed(sim)).toBeCloseTo(RUN_SPEED, 6);
    const { dash, after } = dashSpeeds(sim);
    expect(dash).toBeCloseTo(RUN_SPEED * DASH_MULTIPLIER, 6);
    expect(after).toBeCloseTo(RUN_SPEED, 6);
  });

  it("is the default when no run speed is given", async () => {
    const sim = await makeSim();
    run(sim, 0.2, input());
    expect(topRunSpeed(sim)).toBeCloseTo(RUN_SPEED, 6);
  });
});
