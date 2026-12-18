import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, CHARACTER_RADIUS, STAGE_CEILING, STAGE_HALF_SIZE } from "../src/sim/config";
import { SPIRIT_WARRIOR, TEST_KIT } from "../src/sim/characters";
import { getMoveStats } from "../src/sim/spiritConfig";
import { flightDebugLine, flightPitch } from "../src/sim/flight";
import type { SimInput } from "../src/sim/input";
import type { Simulation } from "../src/sim/simulation";
import { horizontalSpeed, input, makeSim, run, YAW_PLUS_X } from "./helpers";

/** Spec 014: Spirit Warrior's Simulation, with the Flight his kit gives him. */
function spiritSim(start?: { x: number; z: number }): Promise<Simulation> {
  const { jumpHeight, runSpeed, flight } = SPIRIT_WARRIOR.kit;
  return makeSim({ jumpHeight, runSpeed, flight, start });
}

const F = input({ flight: true });
const feet = (sim: Simulation): number => sim.state.position.y - BODY_HEIGHT / 2;
const { slowSpeed, slowClimb } = SPIRIT_WARRIOR.kit.flight!;
/** The camera's pitch when the game starts (radians, positive looks down). */
const NORMAL_VIEW = 0.35;

function speedOf(sim: Simulation): number {
  const { x, y, z } = sim.state.velocity;
  return Math.hypot(x, y, z);
}

/** The angle he flies at, in radians above level. */
function climbAngle(sim: Simulation): number {
  return Math.atan2(sim.state.velocity.y, horizontalSpeed(sim));
}

/** High over the middle of the Stage, hovering. */
async function highSim(start?: { x: number; z: number }): Promise<Simulation> {
  const sim = await flyingSim(start);
  run(sim, 2, input({ up: true }));
  run(sim, 1);
  return sim;
}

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
    expect(feet(sim)).toBeGreaterThan(0.7); // about the table's 1 m (reading 12)
    expect(feet(sim)).toBeLessThan(1.4);
    expect(sim.state.grounded).toBe(false);
  });

  it.each([0.37, 0.4, 0.6, 1])("F while he runs with W, looking %s rad down: he still rises a little first", async (pitch) => {
    const sim = await spiritSim({ x: 0, z: 40 });
    const keys = input({ forward: true, pitch });
    run(sim, 0.5, keys);
    expect(sim.state.grounded).toBe(true);
    sim.step({ ...keys, flight: true }, 1 / 60);
    let highest = 0;
    for (let i = 0; i < 90; i++) {
      sim.step(keys, 1 / 60);
      highest = Math.max(highest, feet(sim));
    }
    expect(highest).toBeGreaterThan(0.7);
    expect(highest).toBeLessThan(1.4);
  });

  it.each([["rising", 0.2], ["falling", 0.9]])("F in a jump, %s: he eases to a stop in the air and hangs there (reading 6)", async (_way, seconds) => {
    const sim = await spiritSim();
    run(sim, 0.5);
    sim.step(input({ jump: true }), 1 / 60);
    run(sim, seconds);
    const before = sim.state.velocity.y;
    sim.step(F, 1 / 60);
    expect(Math.sign(sim.state.velocity.y)).toBe(Math.sign(before)); // not stopped dead
    const height = feet(sim);
    run(sim, 1);
    const hangs = feet(sim);
    expect(Math.sign(hangs - height)).toBe(Math.sign(before));
    expect(Math.abs(hangs - height)).toBeLessThan(4);
    run(sim, 2);
    expect(sim.state.inFlight).toBe(true);
    expect(sim.state.grounded).toBe(false);
    expect(feet(sim)).toBeCloseTo(hangs, 6);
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

describe("spec 014: hovering, up and down (criteria 2 and 3)", () => {
  it("with no key held his place and height stay the same for 10 seconds", async () => {
    const sim = await flyingSim();
    const { x, y, z } = sim.state.position;
    run(sim, 10);
    expect(sim.state.position.x).toBeCloseTo(x, 6);
    expect(sim.state.position.y).toBeCloseTo(y, 6);
    expect(sim.state.position.z).toBeCloseTo(z, 6);
    expect(sim.state.inFlight).toBe(true);
  });

  it("Space raises him and X lowers him", async () => {
    const sim = await flyingSim();
    const start = feet(sim);
    run(sim, 1, input({ up: true }));
    const raised = feet(sim);
    expect(raised).toBeGreaterThan(start + 3);
    run(sim, 1, input({ down: true }));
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

describe("spec 014: F in a Dash", () => {
  it("ends the Dash, and he is in Flight", async () => {
    const sim = await spiritSim({ x: 0, z: 40 });
    run(sim, 0.5);
    sim.step(input({ forward: true, dash: true }), 1 / 60);
    expect(sim.state.dashing).toBe(true);
    sim.step(F, 1 / 60);
    expect(sim.state.inFlight).toBe(true);
    expect(sim.state.dashing).toBe(false);
  });
});

describe("spec 014 v4: he flies where the camera looks (criterion 3, readings 1 and 7)", () => {
  it.each([0.4, 0.8, 1.05])("looking %s rad up, W climbs at exactly that angle", async (up) => {
    const sim = await highSim();
    run(sim, 0.8, input({ forward: true, pitch: -up }));
    expect(climbAngle(sim)).toBeCloseTo(up, 6);
    expect(speedOf(sim)).toBeCloseTo(slowSpeed, 6);
  });

  it("with the camera's normal view W and S fly level", async () => {
    for (const keys of [{ forward: true }, { back: true }]) {
      const sim = await highSim();
      const height = feet(sim);
      run(sim, 1, input({ ...keys, pitch: NORMAL_VIEW }));
      expect(horizontalSpeed(sim)).toBeCloseTo(slowSpeed, 6);
      expect(feet(sim)).toBeCloseTo(height, 6);
    }
  });

  it("W goes the way the camera faces, S the opposite way", async () => {
    const ahead = await highSim();
    const back = await highSim();
    run(ahead, 0.8, input({ forward: true, yaw: YAW_PLUS_X, pitch: -0.6 }));
    run(back, 0.8, input({ back: true, yaw: YAW_PLUS_X, pitch: -0.6 }));
    expect(ahead.state.velocity.x).toBeGreaterThan(5);
    expect(ahead.state.velocity.y).toBeGreaterThan(5);
    expect(back.state.velocity.x).toBeCloseTo(-ahead.state.velocity.x, 6);
    expect(back.state.velocity.y).toBeCloseTo(-ahead.state.velocity.y, 6);
  });

  it("looking down past the normal view he dives, at first less than the camera, then exactly along it", () => {
    expect(flightPitch(NORMAL_VIEW)).toBe(0);
    expect(flightPitch(0.5)).toBeGreaterThan(0);
    expect(flightPitch(0.5)).toBeLessThan(0.5);
    for (const look of [0.8, 1, 1.3, 0, -0.5, -1.05]) expect(flightPitch(look)).toBe(look);
    const steps = Array.from({ length: 236 }, (_, i) => flightPitch(-1.05 + i * 0.01));
    steps.slice(1).forEach((pitch, i) => {
      expect(pitch).toBeGreaterThanOrEqual(steps[i]!); // the more he looks down, the more he dives
      expect(pitch - steps[i]!).toBeLessThan(0.03); // no jump at either end of the ramp
    });
  });

  it("W looking steeply down dives", async () => {
    const sim = await highSim();
    run(sim, 0.8, input({ forward: true, pitch: 1 }));
    expect(climbAngle(sim)).toBeCloseTo(-1, 6);
  });

  it("A and D alone stay level wherever the camera looks", async () => {
    for (const keys of [{ left: true }, { right: true }]) {
      const sim = await highSim();
      const height = feet(sim);
      run(sim, 1, input({ ...keys, pitch: -0.9 }));
      expect(horizontalSpeed(sim)).toBeCloseTo(slowSpeed, 6);
      expect(feet(sim)).toBeCloseTo(height, 6);
    }
  });

  it("Space adds to W, but he never flies faster than his speed", async () => {
    const sim = await highSim();
    const keys = input({ forward: true, up: true });
    let most = 0;
    for (let i = 0; i < 60; i++) {
      sim.step(keys, 1 / 60);
      most = Math.max(most, speedOf(sim));
    }
    expect(sim.state.velocity.y).toBeGreaterThan(slowClimb / 2);
    expect(horizontalSpeed(sim)).toBeGreaterThan(slowSpeed / 2);
    expect(most).toBeLessThanOrEqual(slowSpeed + 1e-9);
  });

  it("W into the ground skims along it, still in Flight; then Space lifts him at once", async () => {
    const sim = await flyingSim();
    run(sim, 1, input({ forward: true, pitch: 1 }));
    expect(sim.state.grounded).toBe(true);
    expect(sim.state.inFlight).toBe(true);
    const at = sim.state.position;
    run(sim, 0.3, input({ forward: true, pitch: 1 }));
    expect(Math.hypot(sim.state.position.x - at.x, sim.state.position.z - at.z)).toBeGreaterThan(1);
    run(sim, 0.1, input({ up: true }));
    expect(sim.state.velocity.y).toBeGreaterThan(0);
  });
});

describe("spec 014: skimming low over the ground (behaviour 1)", () => {
  it.each<[string, Partial<SimInput>]>([["W and X", { forward: true, down: true }], ["W looking steeply down", { forward: true, pitch: 1 }]])("%s: he keeps his level speed in every step", async (_keys, keys) => {
    const high = await highSim();
    run(high, 0.6, input(keys));
    const asked = horizontalSpeed(high);
    const sim = await flyingSim({ x: 0, z: 40 });
    run(sim, 1, input(keys));
    expect(sim.state.grounded).toBe(true);
    let least = Infinity;
    for (let i = 0; i < 180; i++) {
      sim.step(input(keys), 1 / 60);
      least = Math.min(least, horizontalSpeed(sim));
    }
    expect(least).toBeGreaterThan(asked * 0.95);
  });
});

describe("spec 014: the take-off rise never comes later by itself (reading 12)", () => {
  /** On the ground he presses F, `then` happens at once, and 2 s later nothing more has lifted him. */
  async function heightAfter(then: (sim: Simulation) => void): Promise<{ readonly before: number; readonly after: number }> {
    const sim = await spiritSim({ x: 0, z: 40 });
    run(sim, 0.5);
    sim.step(F, 1 / 60);
    then(sim);
    const before = feet(sim);
    run(sim, 2);
    return { before, after: feet(sim) };
  }

  it.each<[string, Partial<SimInput>, number]>([["a tap of Space", { up: true }, 0.05], ["a tap of X", { down: true }, 0.05], ["skimming with W looking down", { forward: true, pitch: 1 }, 2], ["W looking a little down", { forward: true, pitch: 0.6 }, 1]])("%s ends it", async (_what, keys, seconds) => {
    const { before, after } = await heightAfter((sim) => run(sim, seconds, input(keys)));
    expect(after - before).toBeLessThan(0.3);
  });

  it("the feet beam ends it", async () => {
    const { before, after } = await heightAfter((sim) => {
      for (let i = 0; i < 30; i++) {
        sim.thrust({ x: 10, y: 0, z: 0 });
        sim.step(input(), 1 / 60);
      }
    });
    expect(after - before).toBeLessThan(0.3);
  });

  it("a hit ends it: he hovers where the push leaves him (reading 3)", async () => {
    const { before, after } = await heightAfter((sim) => {
      sim.knockback({ x: 8, y: 0, z: 0 });
      run(sim, 0.5);
    });
    expect(after - before).toBeLessThan(0.3);
  });
});

describe("spec 014 v4: he gathers speed and glides to a stop (behaviour 1)", () => {
  it.each<[string, Partial<SimInput>]>([["regular", {}], ["fast", { fast: true }]])("%s: not at full speed at once, and a glide after the keys are let go", async (_pace, shift) => {
    const sim = await highSim({ x: -30, z: 0 });
    const keys = input({ forward: true, yaw: YAW_PLUS_X, ...shift });
    sim.step(keys, 1 / 60);
    const first = speedOf(sim);
    run(sim, 0.6, keys);
    const full = speedOf(sim);
    expect(first).toBeLessThan(full / 4);
    const from = sim.state.position.x;
    sim.step(input(), 1 / 60);
    expect(speedOf(sim)).toBeGreaterThan(full * 0.8);
    run(sim, 1);
    expect(speedOf(sim)).toBe(0);
    expect(sim.state.position.x - from).toBeGreaterThan(1.5);
  });

  it("he swings round into a turn: his speed never drops to nothing when he turns a quarter round", async () => {
    const sim = await highSim();
    run(sim, 0.8, input({ forward: true }));
    let least = Infinity;
    for (let i = 0; i < 30; i++) {
      sim.step(input({ right: true }), 1 / 60);
      least = Math.min(least, speedOf(sim));
    }
    expect(least).toBeGreaterThan(slowSpeed / 2);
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

  it.each<[string, Partial<SimInput>]>([["Space", { up: true }], ["X", { down: true }]])("Shift with only %s is fast too (reading 2)", async (_key, key) => {
    const plain = await highSim();
    const shifted = await highSim();
    run(plain, 0.5, input(key));
    run(shifted, 0.5, input({ ...key, fast: true }));
    expect(shifted.state.flightFast).toBe(true);
    expect(Math.abs(shifted.state.velocity.y)).toBeGreaterThan(Math.abs(plain.state.velocity.y) * 1.5);
  });

  it("Shift with Space and X together moves him nowhere: the hover", async () => {
    const sim = await highSim();
    run(sim, 0.5, input({ up: true, down: true, fast: true }));
    expect(sim.state.flightFast).toBe(false);
    expect(speedOf(sim)).toBe(0);
  });

  it("Shift alone is the hover, not fast Flight (reading 2)", async () => {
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

describe("spec 014: Flight given to another Character (criterion 12)", () => {
  it("the Test Character flies by the same rules, with his own speeds", async () => {
    const flight = { slowSpeed: 6, fastSpeed: 18, slowClimb: 4, fastClimb: 9, takeOffRise: 2 };
    const sim = await makeSim({ jumpHeight: TEST_KIT.jumpHeight, runSpeed: TEST_KIT.runSpeed, flight });
    run(sim, 0.5);
    sim.step(F, 1 / 60);
    run(sim, 2);
    expect(feet(sim)).toBeGreaterThan(1.6);
    expect(feet(sim)).toBeLessThan(2.6);
    run(sim, 1, input({ forward: true, pitch: -0.5 }));
    expect(speedOf(sim)).toBeCloseTo(6, 6);
    expect(climbAngle(sim)).toBeCloseTo(0.5, 6);
    run(sim, 1, input({ up: true, fast: true }));
    expect(sim.state.velocity.y).toBeCloseTo(9, 6);
    run(sim, 1);
    expect(speedOf(sim)).toBe(0);
    sim.step(F, 1 / 60);
    run(sim, 3);
    expect(sim.state.inFlight).toBe(false);
    expect(sim.state.grounded).toBe(true);
  });
});

describe("spec 014: the F3 line", () => {
  it("says off, slow or fast", () => {
    expect(flightDebugLine({ inFlight: false, flightFast: false })).toBe("flight: off");
    expect(flightDebugLine({ inFlight: true, flightFast: false })).toBe("flight: slow");
    expect(flightDebugLine({ inFlight: true, flightFast: true })).toBe("flight: fast");
  });
});
