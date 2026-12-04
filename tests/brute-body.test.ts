import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, CHARACTER_RADIUS, FIXED_DT, JUMP_HEIGHT } from "../src/sim/config";
import { BruteBody, type BodyIntent } from "../src/sim/enemies/bruteBody";
import { BRUTE } from "../src/sim/enemies/bruteTuning";
import { input, makeSim, run } from "./helpers";

const STILL: BodyIntent = { move: { x: 0, z: 0 }, jump: false };

/** Steps the Brute's body; a jump in `intent` is pressed on the first step only. Returns the landings seen. */
function stepBody(brute: BruteBody, seconds: number, intent: BodyIntent = STILL): number {
  let landings = 0;
  const steps = Math.round(seconds / FIXED_DT);
  for (let i = 0; i < steps; i++) if (brute.step(i === 0 ? intent : { ...intent, jump: false }, FIXED_DT).landed) landings++;
  return landings;
}

function feet(brute: BruteBody): number {
  return brute.position.y - BRUTE.height / 2;
}

describe("the Brute's body in the Stage (spec 004 items 12-15)", () => {
  it("stands on the ground and walks at about 80% of the Character's run speed", async () => {
    const sim = await makeSim();
    const brute = new BruteBody(sim, { x: 20, z: 0 });
    stepBody(brute, 0.5);
    expect(brute.grounded).toBe(true);
    expect(feet(brute)).toBeCloseTo(0, 1);
    const startX = brute.position.x;
    stepBody(brute, 1, { move: { x: 1, z: 0 }, jump: false });
    expect(brute.position.x - startX).toBeCloseTo(BRUTE.speed, 0);
    expect(brute.blocked).toBe(false);
  });

  it("is blocked when it walks into a box", async () => {
    const sim = await makeSim();
    const brute = new BruteBody(sim, { x: 0, z: -3 }); // the 6 x 6 box is centred at (0, -12)
    stepBody(brute, 0.2);
    stepBody(brute, 1.5, { move: { x: 0, z: -1 }, jump: false });
    expect(brute.blocked).toBe(true);
    expect(brute.position.z).toBeGreaterThan(-9 + BRUTE.radius - 0.1);
  });

  it("jumps about 4 m high, higher than the Character's single jump, and lands once", async () => {
    const sim = await makeSim();
    const brute = new BruteBody(sim, { x: 20, z: 0 });
    stepBody(brute, 0.2);
    let peak = 0;
    let landings = 0;
    for (let i = 0; i < 120; i++) {
      if (brute.step({ move: { x: 0, z: 0 }, jump: i === 0 }, FIXED_DT).landed) landings++;
      peak = Math.max(peak, feet(brute));
    }
    expect(peak).toBeGreaterThan(3.7);
    expect(peak).toBeLessThan(4.3);
    expect(peak).toBeGreaterThan(JUMP_HEIGHT + 1);
    expect(landings).toBe(1);
    expect(brute.grounded).toBe(true);
  });

  it("its jump is fast and heavy: up and down in under 1.3 s", async () => {
    const sim = await makeSim();
    const brute = new BruteBody(sim, { x: 20, z: 0 });
    stepBody(brute, 0.2);
    brute.step({ move: { x: 0, z: 0 }, jump: true }, FIXED_DT);
    let airborne = FIXED_DT;
    while (!brute.grounded && airborne < 3) {
      brute.step(STILL, FIXED_DT);
      airborne += FIXED_DT;
    }
    expect(airborne).toBeLessThan(1.3);
  });

  it("walking on flat ground and into boxes without jumping never counts as a landing", async () => {
    const sim = await makeSim();
    const brute = new BruteBody(sim, { x: 0, z: -3 });
    let landings = stepBody(brute, 0.3);
    landings += stepBody(brute, 3, { move: { x: 0, z: -1 }, jump: false });
    landings += stepBody(brute, 3, { move: { x: 1, z: 0 }, jump: false });
    landings += stepBody(brute, 3, { move: { x: -0.6, z: 0.8 }, jump: false });
    expect(landings).toBe(0);
  });

  it("the Character cannot walk through the Brute", async () => {
    const sim = await makeSim();
    const brute = new BruteBody(sim, { x: 0, z: -6 });
    stepBody(brute, 0.2);
    for (let i = 0; i < 90; i++) {
      sim.step(input({ forward: true }), FIXED_DT);
      brute.step(STILL, FIXED_DT);
    }
    const gap = Math.abs(sim.state.position.z - brute.position.z);
    expect(gap).toBeGreaterThan(BRUTE.radius + 0.3);
  });

  it("walking into the Character does not count as blocked for the Brute", async () => {
    const sim = await makeSim();
    const brute = new BruteBody(sim, { x: 0, z: -4 });
    stepBody(brute, 0.2);
    for (let i = 0; i < 60; i++) {
      run(sim, FIXED_DT);
      brute.step({ move: { x: 0, z: 1 }, jump: false }, FIXED_DT);
      expect(brute.blocked).toBe(false);
    }
  });

  it("the Brute never ends up inside the Character, walking or coming down from a jump", async () => {
    const sim = await makeSim();
    const brute = new BruteBody(sim, { x: 0, z: -3 });
    stepBody(brute, 0.2);
    // Both bodies are upright capsules: the nearest points of their centre segments must stay a full radius apart.
    const touching = BRUTE.radius + CHARACTER_RADIUS - 0.05;
    const segments = BRUTE.height / 2 - BRUTE.radius + (BODY_HEIGHT / 2 - CHARACTER_RADIUS);
    for (let i = 0; i < 120; i++) {
      run(sim, FIXED_DT);
      brute.step({ move: { x: 0, z: 1 }, jump: i === 30 }, FIXED_DT);
      const p = sim.state.position;
      const b = brute.position;
      const verticalGap = Math.max(0, Math.abs(p.y - b.y) - segments);
      const overlap = Math.hypot(p.x - b.x, verticalGap, p.z - b.z) < touching;
      expect(overlap, `step ${i}: Character ${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)} Brute ${b.x.toFixed(2)},${b.y.toFixed(2)},${b.z.toFixed(2)}`).toBe(false);
    }
  });

  it("the camera ray passes through the Brute", async () => {
    const sim = await makeSim();
    const brute = new BruteBody(sim, { x: 0, z: 5 });
    stepBody(brute, 0.2);
    expect(sim.freeDistance({ x: 0, y: 1.5, z: 0 }, { x: 0, y: 0, z: 1 }, 10)).toBe(10);
  });

  it("after it is removed, nothing of it is left in the Stage", async () => {
    const sim = await makeSim();
    const brute = new BruteBody(sim, { x: 0, z: -6 });
    stepBody(brute, 0.2);
    brute.dispose();
    run(sim, 1.5, input({ forward: true }));
    expect(sim.state.position.z).toBeLessThan(-8 + BODY_HEIGHT / 2);
  });
});
