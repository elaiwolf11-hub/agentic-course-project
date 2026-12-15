/** Spec 008d reading 12: the game tells the figure how many jumps he made, on the ground and in the air. */
import { describe, expect, it } from "vitest";
import { FIXED_DT, OBSTACLES } from "../src/sim/config";
import type { Simulation } from "../src/sim/simulation";
import { input, makeSim, run } from "./helpers";

const counts = ({ state }: Simulation): readonly number[] => [state.jumps, state.airJumps];
const pressJump = (sim: Simulation): void => sim.step(input({ jump: true }), FIXED_DT);

describe("spec 008d reading 12: the game counts his jumps", () => {
  it("counts a jump from the ground, the one in the air, and no press beyond them", async () => {
    const sim = await makeSim();
    run(sim, 0.2);
    expect(counts(sim)).toEqual([0, 0]);
    pressJump(sim);
    expect(counts(sim)).toEqual([1, 0]);
    run(sim, 0.2);
    pressJump(sim);
    expect(counts(sim)).toEqual([2, 1]);
    run(sim, 0.2);
    pressJump(sim);
    expect(counts(sim)).toEqual([2, 1]);
    run(sim, 3);
    pressJump(sim);
    expect(counts(sim)).toEqual([3, 1]);
  });

  it("just after an edge a jump counts as one from the ground, and later as one in the air (reading 15)", async () => {
    const box = OBSTACLES[0];
    for (const [wait, expected] of [[0.05, [1, 0]], [0.2, [1, 1]]] as const) {
      const sim = await makeSim({ start: { x: box.x, z: box.z - box.depth / 2 + 0.5, feetHeight: box.height } });
      run(sim, 0.2);
      for (let i = 0; i < 200 && sim.state.grounded; i++) sim.step(input({ forward: true }), FIXED_DT);
      expect(sim.state.grounded).toBe(false);
      run(sim, wait);
      pressJump(sim);
      expect(counts(sim)).toEqual(expected);
    }
  });
});
