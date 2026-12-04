import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, DASH_CHARGES, FIXED_DT, STAGE_HALF_SIZE } from "../src/sim/config";
import { input, makeSim, run } from "./helpers";

describe("knockback from the Brute's landing shockwave (spec 004 item 15)", () => {
  it("throws the Character away and up, even while it holds a key toward the Brute", async () => {
    const sim = await makeSim();
    run(sim, 0.2);
    sim.knockback({ x: 12, y: 5, z: 0 });
    let peak = sim.state.position.y;
    for (let i = 0; i < 18; i++) {
      sim.step(input({ left: true }), FIXED_DT); // yaw 0: left is -x, toward where the push came from
      peak = Math.max(peak, sim.state.position.y);
    }
    expect(sim.state.position.x).toBeGreaterThan(2);
    expect(peak).toBeGreaterThan(BODY_HEIGHT / 2 + 0.3);
  });

  it("wins over a dash that is under way", async () => {
    const sim = await makeSim();
    run(sim, 0.2);
    sim.step(input({ forward: true, dash: true }), FIXED_DT);
    sim.knockback({ x: 12, y: 5, z: 0 });
    run(sim, 0.15, input({ forward: true }));
    expect(sim.state.velocity.x).toBeGreaterThan(5);
  });

  it("a jump pressed during the push does nothing: the throw plays out", async () => {
    const sim = await makeSim();
    run(sim, 0.2);
    sim.knockback({ x: 12, y: 5, z: 0 });
    sim.step(input({ jump: true }), FIXED_DT);
    expect(sim.state.velocity.y).toBeLessThan(5);
  });

  it("a push into a wall: the wall stops it sideways, it keeps rising without a pause", async () => {
    const sim = await makeSim({ start: { x: STAGE_HALF_SIZE - 1.5, z: 0 } });
    run(sim, 0.2);
    sim.knockback({ x: 12, y: 5, z: 0 });
    const stalls: number[] = [];
    for (let i = 0; i < 10; i++) {
      const before = sim.state.position.y;
      sim.step(input(), FIXED_DT);
      if (sim.state.position.y <= before + 1e-3) stalls.push(i);
    }
    expect(sim.state.position.x).toBeGreaterThan(STAGE_HALF_SIZE - 0.5); // it reached the wall
    expect(stalls).toEqual([]);
  });

  it("after it ends the Character runs normally again", async () => {
    const sim = await makeSim();
    run(sim, 0.2);
    sim.knockback({ x: 12, y: 5, z: 0 });
    run(sim, 2, input({ left: true }));
    expect(sim.state.velocity.x).toBeLessThan(-5);
  });
});

describe("respawn at the start (spec 004 item 7)", () => {
  it("puts the Character back at the start, still, on the ground, with full dash charges", async () => {
    const sim = await makeSim();
    run(sim, 0.5, input({ forward: true, right: true }));
    sim.step(input({ dash: true, jump: true }), FIXED_DT);
    run(sim, 0.1);
    sim.knockback({ x: 3, y: 5, z: 3 });
    sim.respawn();
    expect(sim.state.position.x).toBeCloseTo(0, 5);
    expect(sim.state.position.z).toBeCloseTo(0, 5);
    expect(sim.state.velocity).toEqual({ x: 0, y: 0, z: 0 });
    expect(sim.state.dashCharges).toBe(DASH_CHARGES);
    run(sim, 0.3);
    expect(sim.state.grounded).toBe(true);
    expect(Math.hypot(sim.state.position.x, sim.state.position.z)).toBeLessThan(0.01);
  });
});
