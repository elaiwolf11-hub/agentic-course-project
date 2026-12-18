import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, CHARACTER_RADIUS, STAGE_CEILING, STAGE_HALF_SIZE } from "../src/sim/config";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import { getMoveStats } from "../src/sim/spiritConfig";
import { flightDebugLine } from "../src/sim/flight";
import type { Simulation } from "../src/sim/simulation";
import { horizontalSpeed, input, makeSim, run, YAW_PLUS_X } from "./helpers";

/** Spec 014: Spirit Warrior's Simulation, with the Flight his kit gives him. */
function spiritSim(start?: { x: number; z: number }): Promise<Simulation> {
  const { jumpHeight, runSpeed, flight } = SPIRIT_WARRIOR.kit;
  return makeSim({ jumpHeight, runSpeed, flight, start });
}

const F = input({ flight: true });
const feet = (sim: Simulation): number => sim.state.position.y - BODY_HEIGHT / 2;

/** Lets him settle on the ground, then presses F once and lets the take-off end. */
async function flyingSim(start?: { x: number; z: number }): Promise<Simulation> {
  const sim = await spiritSim(start);
  run(sim, 0.5);
  sim.step(F, 1 / 60);
  run(sim, 1);
  return sim;
}

describe("spec 014: F starts and stops Flight (criterion 1)", () => {
  it("F on the ground starts Flight: he rises a little and stays up", async () => {
    const sim = await spiritSim();
    run(sim, 0.5);
    expect(sim.state.grounded).toBe(true);
    sim.step(F, 1 / 60);
    expect(sim.state.inFlight).toBe(true);
    run(sim, 1);
    expect(feet(sim)).toBeGreaterThan(0.5);
    expect(sim.state.grounded).toBe(false);
  });

  it("F in a jump starts Flight where he is", async () => {
    const sim = await spiritSim();
    run(sim, 0.5);
    sim.step(input({ jump: true }), 1 / 60);
    run(sim, 0.2);
    sim.step(F, 1 / 60);
    const height = feet(sim);
    run(sim, 2);
    expect(sim.state.inFlight).toBe(true);
    expect(Math.abs(feet(sim) - height)).toBeLessThan(0.05);
  });

  it("F again ends Flight: he falls and lands", async () => {
    const sim = await flyingSim();
    sim.step(F, 1 / 60);
    expect(sim.state.inFlight).toBe(false);
    run(sim, 0.1);
    expect(sim.state.velocity.y).toBeLessThan(0);
    run(sim, 2);
    expect(sim.state.grounded).toBe(true);
  });

  it("Run over (respawn) brings him back on the ground, not flying", async () => {
    const sim = await flyingSim();
    sim.respawn();
    expect(sim.state.inFlight).toBe(false);
    run(sim, 1);
    expect(sim.state.grounded).toBe(true);
  });
});

describe("spec 014: hovering, up, down and level (criteria 2 and 3)", () => {
  it("with no key held his height stays the same for 10 seconds", async () => {
    const sim = await flyingSim();
    const height = feet(sim);
    run(sim, 10);
    expect(feet(sim)).toBeCloseTo(height, 6);
    expect(sim.state.inFlight).toBe(true);
  });

  it("Space raises him and X lowers him", async () => {
    const sim = await flyingSim();
    const start = feet(sim);
    run(sim, 1, input({ up: true }));
    const raised = feet(sim);
    expect(raised).toBeGreaterThan(start + 3);
    run(sim, 0.5, input({ down: true }));
    expect(feet(sim)).toBeLessThan(raised - 2);
  });

  it("X at the ground stops him there, still in Flight", async () => {
    const sim = await flyingSim();
    run(sim, 2, input({ down: true }));
    expect(sim.state.grounded).toBe(true);
    expect(sim.state.inFlight).toBe(true);
    run(sim, 1);
    expect(sim.state.inFlight).toBe(true);
  });

  it("W/A/S/D move him level: his height does not change", async () => {
    const sim = await flyingSim();
    const height = feet(sim);
    const x = sim.state.position.x;
    run(sim, 1, input({ forward: true, yaw: YAW_PLUS_X }));
    expect(sim.state.position.x).toBeGreaterThan(x + 5);
    expect(feet(sim)).toBeCloseTo(height, 6);
  });

  it("a jump press in Flight is no jump, and Shift in Flight is no Dash", async () => {
    const sim = await flyingSim();
    const { jumps, dashCharges } = sim.state;
    sim.step(input({ jump: true }), 1 / 60);
    sim.step(input({ dash: true, fast: true }), 1 / 60);
    run(sim, 0.3);
    expect(sim.state.jumps).toBe(jumps);
    expect(sim.state.dashCharges).toBe(dashCharges);
    expect(sim.state.dashing).toBe(false);
  });
});

describe("spec 014: the ceiling and the walls (criteria 4 and 5)", () => {
  it("he cannot fly past the Stage's ceiling", async () => {
    const sim = await flyingSim();
    run(sim, 12, input({ up: true }));
    const top = sim.state.position.y + BODY_HEIGHT / 2;
    expect(top).toBeLessThanOrEqual(STAGE_CEILING + 1e-9);
    expect(top).toBeGreaterThan(STAGE_CEILING - 1);
    expect(sim.state.velocity.y).toBeLessThanOrEqual(0);
  });

  it("the ceiling is the Stage's: a big push upward stops there too, with no Flight", async () => {
    const sim = await makeSim();
    run(sim, 0.5);
    sim.knockback({ x: 0, y: 80, z: 0 });
    let highest = 0;
    for (let i = 0; i < 300; i++) {
      sim.step(input(), 1 / 60);
      highest = Math.max(highest, sim.state.position.y + BODY_HEIGHT / 2);
    }
    expect(highest).toBeLessThanOrEqual(STAGE_CEILING + 1e-9);
  });

  it("flying high at a wall does not take him off the Stage", async () => {
    const sim = await flyingSim();
    run(sim, 3, input({ up: true }));
    expect(feet(sim)).toBeGreaterThan(25);
    run(sim, 6, input({ forward: true, fast: true, yaw: YAW_PLUS_X }));
    expect(sim.state.position.x).toBeLessThanOrEqual(STAGE_HALF_SIZE - CHARACTER_RADIUS + 1e-9);
  });
});

describe("spec 014: fast Flight (criterion 6)", () => {
  it("Shift held while moving is clearly faster than slow Flight and than the feet beam's top speed", async () => {
    const sim = await flyingSim({ x: -45, z: 0 }); // room to fly 3 s along +x
    run(sim, 1, input({ forward: true, yaw: YAW_PLUS_X }));
    const slow = horizontalSpeed(sim);
    expect(sim.state.flightFast).toBe(false);
    run(sim, 1, input({ forward: true, fast: true, yaw: YAW_PLUS_X }));
    const fast = horizontalSpeed(sim);
    expect(sim.state.flightFast).toBe(true);
    expect(fast).toBeGreaterThan(slow * 1.5);
    expect(fast).toBeGreaterThan(getMoveStats("feetBeam").topSpeed);
    run(sim, 1, input({ forward: true, yaw: YAW_PLUS_X }));
    expect(horizontalSpeed(sim)).toBeCloseTo(slow, 6);
    expect(sim.state.flightFast).toBe(false);
  });

  it("Shift held with no W/A/S/D is the hover, not fast Flight (reading 2)", async () => {
    const sim = await flyingSim();
    run(sim, 0.5, input({ fast: true }));
    expect(sim.state.flightFast).toBe(false);
    expect(horizontalSpeed(sim)).toBe(0);
  });
});

describe("spec 014: pushes in Flight (reading 3, behaviour 3)", () => {
  it("a hit pushes him, then he hovers where the push ends, still in Flight", async () => {
    const sim = await flyingSim();
    run(sim, 1, input({ up: true }));
    sim.knockback({ x: 8, y: 4, z: 0 });
    run(sim, 2);
    expect(sim.state.inFlight).toBe(true);
    const height = feet(sim);
    run(sim, 2);
    expect(feet(sim)).toBeCloseTo(height, 6);
    expect(horizontalSpeed(sim)).toBe(0);
  });

  it("a feet beam push that ends in Flight leaves him hovering, not drifting at the beam's speed", async () => {
    const sim = await flyingSim();
    for (let i = 0; i < 30; i++) {
      sim.thrust({ x: 25, y: 5, z: 0 });
      sim.step(input(), 1 / 60);
    }
    run(sim, 1);
    expect(sim.state.inFlight).toBe(true);
    expect(horizontalSpeed(sim)).toBe(0);
    expect(sim.state.velocity.y).toBe(0);
  });
});

describe("spec 014: a Character with no Flight (criterion 11)", () => {
  it("F, X, Space held and Shift held change nothing for the Test Character", async () => {
    const plain = await makeSim();
    const pressed = await makeSim();
    const steps = [input({ forward: true }), input({ jump: true }), input({ forward: true }), input({ dash: true })];
    for (let i = 0; i < 240; i++) {
      const base = steps[i % steps.length];
      plain.step(base, 1 / 60);
      pressed.step({ ...base, flight: i % 7 === 0, up: true, down: i % 3 === 0, fast: true }, 1 / 60);
    }
    expect(pressed.state).toEqual(plain.state);
    expect(pressed.state.inFlight).toBe(false);
  });
});

describe("spec 014: the F3 line", () => {
  it("says off, slow or fast", () => {
    expect(flightDebugLine({ inFlight: false, flightFast: false })).toBe("flight: off");
    expect(flightDebugLine({ inFlight: true, flightFast: false })).toBe("flight: slow");
    expect(flightDebugLine({ inFlight: true, flightFast: true })).toBe("flight: fast");
  });
});
