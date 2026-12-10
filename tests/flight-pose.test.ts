/** Spec 007d behaviour 3: the flying pose's tilt along the feet beam's flight, and its quick turn back upright. */
import { describe, expect, it } from "vitest";
import { POSE_TURN_TIME, flightTilt, nextTilt } from "../src/render/flightPose";

const deg = (d: number): number => (d * Math.PI) / 180;
const unit = (x: number, y: number, z: number) => {
  const l = Math.hypot(x, y, z);
  return { x: x / l, y: y / l, z: z / l };
};

describe("the flying pose's tilt (criterion 8)", () => {
  it("lies flat on a level flight, tilts up with a steep one, stands on its head straight down", () => {
    expect(flightTilt({ x: 0, y: 0, z: -1 })).toBeCloseTo(deg(90), 9);
    expect(flightTilt(unit(1, 1, 0))).toBeCloseTo(deg(45), 9);
    expect(flightTilt({ x: 0, y: 1, z: 0 })).toBeCloseTo(0, 9);
    expect(flightTilt(unit(0, -1, -1))).toBeCloseTo(deg(135), 9);
    expect(flightTilt({ x: 0, y: -1, z: 0 })).toBeCloseTo(deg(180), 9);
  });

  it("turns from lying flat to upright within the turn time, and never past it", () => {
    let tilt = deg(90);
    let steps = 0;
    const dt = 1 / 60;
    while (tilt > 0 && steps < 100) {
      const next = nextTilt(tilt, 0, dt);
      expect(next).toBeLessThanOrEqual(tilt);
      expect(next).toBeGreaterThanOrEqual(0);
      tilt = next;
      steps++;
    }
    expect(steps * dt).toBeLessThanOrEqual(POSE_TURN_TIME + 1e-9);
  });

  it("even head down turns upright within the turn time", () => {
    let tilt = deg(180);
    for (let t = 0; t < POSE_TURN_TIME - 1e-9; t += 1 / 60) tilt = nextTilt(tilt, 0, 1 / 60);
    expect(tilt).toBeCloseTo(0, 9);
  });

  it("follows a new flight angle the same way, from either side", () => {
    expect(nextTilt(0, deg(90), POSE_TURN_TIME)).toBeCloseTo(deg(90), 9);
    expect(nextTilt(deg(135), deg(45), POSE_TURN_TIME)).toBeCloseTo(deg(45), 9);
    expect(nextTilt(deg(45), deg(45), 1 / 60)).toBeCloseTo(deg(45), 9);
  });
});
