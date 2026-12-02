import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, RUN_SPEED, ACCEL_TIME, FIXED_DT } from "../src/sim/config";
import { horizontalSpeed, input, makeSim, run, YAW_PLUS_X } from "./helpers";

const TOLERANCE = 0.1;
const TARGET_SPEED = 6 * BODY_HEIGHT; // 6 body lengths per second

describe("run speed constant", () => {
  it("is 6 body lengths per second", () => {
    expect(RUN_SPEED).toBeCloseTo(TARGET_SPEED, 6);
  });
});

describe("accelerating and stopping", () => {
  it("reaches run speed within about 0.15 s and moves away from the camera", async () => {
    const sim = await makeSim();
    run(sim, ACCEL_TIME + 2 * FIXED_DT, input({ forward: true }));
    expect(horizontalSpeed(sim)).toBeGreaterThan(TARGET_SPEED * (1 - TOLERANCE));
    expect(horizontalSpeed(sim)).toBeLessThan(TARGET_SPEED * (1 + TOLERANCE));
    // Camera yaw 0 looks along -z, so moving away from the camera means -z.
    expect(sim.state.velocity.z).toBeLessThan(0);
    expect(Math.abs(sim.state.velocity.x)).toBeLessThan(0.01);
    expect(sim.state.position.z).toBeLessThan(0);
  });

  it("does not jump straight to full speed", async () => {
    const sim = await makeSim();
    run(sim, 3 * FIXED_DT, input({ forward: true }));
    expect(horizontalSpeed(sim)).toBeLessThan(TARGET_SPEED * 0.6);
    expect(horizontalSpeed(sim)).toBeGreaterThan(0);
  });

  it("stops within about 0.15 s after input is released, and not instantly", async () => {
    const sim = await makeSim();
    run(sim, 0.5, input({ forward: true, yaw: YAW_PLUS_X })); // along +x: no obstacle in the way
    run(sim, 3 * FIXED_DT, input());
    expect(horizontalSpeed(sim)).toBeGreaterThan(0.5);
    run(sim, ACCEL_TIME + 2 * FIXED_DT, input());
    expect(horizontalSpeed(sim)).toBeLessThan(0.05);
  });

  it("normalizes diagonal input so it is not faster than straight", async () => {
    const sim = await makeSim();
    run(sim, 0.5, input({ forward: true, right: true, yaw: YAW_PLUS_X }));
    expect(horizontalSpeed(sim)).toBeLessThan(TARGET_SPEED * (1 + TOLERANCE));
    expect(horizontalSpeed(sim)).toBeGreaterThan(TARGET_SPEED * (1 - TOLERANCE));
  });
});

describe("direction follows the camera", () => {
  it("moves along the new camera direction after the camera is turned 90 degrees", async () => {
    const sim = await makeSim();
    run(sim, 1, input({ forward: true, yaw: YAW_PLUS_X }));
    expect(sim.state.position.x).toBeGreaterThan(5);
    expect(Math.abs(sim.state.position.z)).toBeLessThan(0.1);
  });

  it("maps A, S and D relative to the camera", async () => {
    const left = await makeSim();
    run(left, 0.5, input({ left: true }));
    expect(left.state.position.x).toBeLessThan(-2);

    const right = await makeSim();
    run(right, 0.5, input({ right: true }));
    expect(right.state.position.x).toBeGreaterThan(2);

    const back = await makeSim();
    run(back, 0.5, input({ back: true }));
    expect(back.state.position.z).toBeGreaterThan(2);
  });
});

describe("measured speed", () => {
  it("covers 6 body lengths per second (within 10%) at full run", async () => {
    const sim = await makeSim();
    run(sim, 0.5, input({ forward: true, yaw: YAW_PLUS_X })); // reach full speed
    const startX = sim.state.position.x;
    run(sim, 1, input({ forward: true, yaw: YAW_PLUS_X }));
    const distance = sim.state.position.x - startX;
    const bodyLengthsPerSecond = distance / 1 / BODY_HEIGHT;
    expect(bodyLengthsPerSecond).toBeGreaterThan(6 * (1 - TOLERANCE));
    expect(bodyLengthsPerSecond).toBeLessThan(6 * (1 + TOLERANCE));
  });
});
