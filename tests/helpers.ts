import { createSimulation, type Simulation, type SimulationOptions } from "../src/sim/simulation";
import { NO_INPUT, type SimInput } from "../src/sim/input";
import { FIXED_DT } from "../src/sim/config";

/** Yaw that makes "forward" point along +x on the Stage (camera turned right by 90 degrees). */
export const YAW_PLUS_X = -Math.PI / 2;

export function makeSim(options?: SimulationOptions): Promise<Simulation> {
  return createSimulation(options);
}

export function input(overrides: Partial<SimInput> = {}): SimInput {
  return { ...NO_INPUT, ...overrides };
}

/** Steps the simulation for `seconds` of game time with the same input every step. */
export function run(sim: Simulation, seconds: number, inp: SimInput = NO_INPUT): void {
  const steps = Math.round(seconds / FIXED_DT);
  for (let i = 0; i < steps; i++) sim.step(inp, FIXED_DT);
}

/** One step with `pressed` actions (jump/dash are one-step presses), then the rest idle-held. */
export function horizontalSpeed(sim: Simulation): number {
  return Math.hypot(sim.state.velocity.x, sim.state.velocity.z);
}
