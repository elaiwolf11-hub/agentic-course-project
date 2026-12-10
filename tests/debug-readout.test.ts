import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, DASH_CHARGES, DASH_REFILL_TIME, FIXED_DT, RUN_SPEED_BODY_LENGTHS, STAGE_HALF_SIZE } from "../src/sim/config";
import { debugReadout } from "../src/sim/debugReadout";
import { formatReadout } from "../src/render/debugPanel";
import { input, makeSim, run, YAW_PLUS_X } from "./helpers";

describe("debug panel readout (spec 001 checks 11 and 13)", () => {
  it("shows a Character standing still: speed 0, height 0, on the ground, all dash charges", async () => {
    const sim = await makeSim();
    run(sim, 0.5, input());
    const r = debugReadout(sim.state, 0);
    expect(r.speedBodyLengths).toBeCloseTo(0, 2);
    expect(r.feetHeightBodyLengths).toBeCloseTo(0, 1);
    expect(r.grounded).toBe(true);
    expect(r.dashCharges).toBe(DASH_CHARGES);
  });

  it("shows the run speed in body lengths per second, matching the simulation", async () => {
    const sim = await makeSim();
    run(sim, 1, input({ forward: true, yaw: YAW_PLUS_X })); // +x is clear of obstacles
    const r = debugReadout(sim.state, YAW_PLUS_X);
    const simSpeed = Math.hypot(sim.state.velocity.x, sim.state.velocity.z) / BODY_HEIGHT;
    expect(r.speedBodyLengths).toBeCloseTo(simSpeed, 6);
    expect(r.speedBodyLengths).toBeGreaterThan(RUN_SPEED_BODY_LENGTHS * 0.9);
    expect(r.speedBodyLengths).toBeLessThan(RUN_SPEED_BODY_LENGTHS * 1.1);
  });

  it("shows height above 0 and not on the ground during a jump, then back to 0", async () => {
    const sim = await makeSim();
    run(sim, 0.2, input());
    sim.step(input({ jump: true }), FIXED_DT);
    run(sim, 0.2, input());
    const mid = debugReadout(sim.state, 0);
    expect(mid.feetHeightBodyLengths).toBeGreaterThan(0.1);
    expect(mid.grounded).toBe(false);
    expect(mid.feetHeightBodyLengths).toBeCloseTo((sim.state.position.y - BODY_HEIGHT / 2) / BODY_HEIGHT, 6);
    run(sim, 2, input());
    const landed = debugReadout(sim.state, 0);
    expect(landed.feetHeightBodyLengths).toBeCloseTo(0, 1);
    expect(landed.grounded).toBe(true);
  });

  it("keeps speed on the ground and adds the 3D speed, so a standing jump's climb shows only in 3D (spec 007d v4, ruling D9b)", async () => {
    const sim = await makeSim();
    run(sim, 0.2, input());
    sim.step(input({ jump: true }), FIXED_DT);
    run(sim, 0.05, input());
    const { x, y, z } = sim.state.velocity;
    expect(Math.hypot(x, z)).toBeLessThan(0.01);
    expect(y).toBeGreaterThan(1);
    const r = debugReadout(sim.state, 0);
    expect(r.speedBodyLengths).toBeCloseTo(Math.hypot(x, z) / BODY_HEIGHT, 6);
    expect(r.speed3dBodyLengths).toBeCloseTo(Math.hypot(x, y, z) / BODY_HEIGHT, 6);
  });

  it("lists the speed 3D line right under the speed line (spec 007d v4, ruling D9b)", async () => {
    const sim = await makeSim();
    const lines = formatReadout(sim.state, 0, []).split("\n");
    expect(lines[0]).toMatch(/^speed: [\d.]+ body lengths\/s$/);
    expect(lines[1]).toMatch(/^speed 3D: [\d.]+ body lengths\/s$/);
  });

  it("shows one dash charge fewer after a dash, then refills", async () => {
    const sim = await makeSim();
    run(sim, 0.2, input({ forward: true }));
    sim.step(input({ forward: true, dash: true }), FIXED_DT);
    expect(debugReadout(sim.state, 0).dashCharges).toBe(DASH_CHARGES - 1);
    run(sim, DASH_REFILL_TIME + 0.5, input());
    expect(debugReadout(sim.state, 0).dashCharges).toBe(DASH_CHARGES);
  });

  it("shows the position in body lengths, which stops changing at an edge", async () => {
    const sim = await makeSim();
    run(sim, 12, input({ forward: true, yaw: YAW_PLUS_X }));
    const a = debugReadout(sim.state, YAW_PLUS_X);
    expect(a.positionBodyLengths.x).toBeCloseTo(sim.state.position.x / BODY_HEIGHT, 6);
    expect(a.positionBodyLengths.z).toBeCloseTo(sim.state.position.z / BODY_HEIGHT, 6);
    expect(a.positionBodyLengths.x * BODY_HEIGHT).toBeLessThan(STAGE_HALF_SIZE);
    run(sim, 1, input({ forward: true, yaw: YAW_PLUS_X }));
    const b = debugReadout(sim.state, YAW_PLUS_X);
    expect(b.positionBodyLengths.x).toBeCloseTo(a.positionBodyLengths.x, 2);
  });

  it("shows the camera direction in degrees from 0 to 360", async () => {
    const sim = await makeSim();
    expect(debugReadout(sim.state, 0).cameraDegrees).toBeCloseTo(0, 6);
    expect(debugReadout(sim.state, YAW_PLUS_X).cameraDegrees).toBeCloseTo(270, 6);
    expect(debugReadout(sim.state, Math.PI / 2 + 2 * Math.PI).cameraDegrees).toBeCloseTo(90, 6);
  });
});
