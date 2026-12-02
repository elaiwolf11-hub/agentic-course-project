import { describe, expect, it } from "vitest";
import { makeSim, run, input, YAW_PLUS_X } from "./helpers";
import { placeCamera, CAMERA_DISTANCE } from "../src/sim/camera";
import { OBSTACLES, STAGE_HALF_SIZE } from "../src/sim/config";

const START_PITCH = 0.35;

function insideStage(p: { x: number; z: number }): boolean {
  return Math.abs(p.x) < STAGE_HALF_SIZE && Math.abs(p.z) < STAGE_HALF_SIZE;
}

function insideAnyObstacle(p: { x: number; y: number; z: number }): boolean {
  return OBSTACLES.some(
    (o) => Math.abs(p.x - o.x) < o.width / 2 && Math.abs(p.z - o.z) < o.depth / 2 && p.y < o.height,
  );
}

describe("third-person camera placement", () => {
  it("keeps its full distance behind the Character in open space", async () => {
    const sim = await makeSim();
    const cam = placeCamera(sim, 0, START_PITCH);
    const p = sim.state.position;
    const dist = Math.hypot(cam.position.x - cam.lookAt.x, cam.position.y - cam.lookAt.y, cam.position.z - cam.lookAt.z);
    expect(dist).toBeCloseTo(CAMERA_DISTANCE, 1);
    expect(cam.position.z).toBeGreaterThan(p.z); // yaw 0 looks along -z, so the camera sits on the +z side
  });

  it("stays inside the Stage when the Character backs into an edge for several seconds", async () => {
    const sim = await makeSim();
    run(sim, 14, input({ back: true }));
    const cam = placeCamera(sim, 0, START_PITCH);
    expect(insideStage(cam.position)).toBe(true);
  });

  it("stays inside the Stage at every edge", async () => {
    for (const yaw of [0, Math.PI / 2, Math.PI, YAW_PLUS_X]) {
      const sim = await makeSim();
      run(sim, 14, input({ back: true, yaw }));
      const cam = placeCamera(sim, yaw, START_PITCH);
      expect(insideStage(cam.position)).toBe(true);
    }
  });

  it("does not end up inside an obstacle behind the Character", async () => {
    const sim = await makeSim();
    // The first obstacle is straight ahead (-z) of the start. Walk up to it, then turn the camera
    // around (yaw = PI looks along +z) so the obstacle is behind the Character, between it and the camera.
    run(sim, 3, input({ forward: true }));
    const cam = placeCamera(sim, Math.PI, 0);
    expect(insideAnyObstacle(cam.position)).toBe(false);
  });
});
