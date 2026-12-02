import { describe, expect, it } from "vitest";
import { makeSim, run, input, YAW_PLUS_X } from "./helpers";
import { placeCamera, CAMERA_DISTANCE, type Vec3 } from "../src/sim/camera";
import { BODY_HEIGHT, FIXED_DT, OBSTACLES, STAGE_HALF_SIZE } from "../src/sim/config";
import type { Simulation } from "../src/sim/simulation";

const START_PITCH = 0.35;

function insideStage(p: { x: number; z: number }): boolean {
  return Math.abs(p.x) < STAGE_HALF_SIZE && Math.abs(p.z) < STAGE_HALF_SIZE;
}

function insideAnyObstacle(p: { x: number; y: number; z: number }): boolean {
  return OBSTACLES.some(
    (o) => Math.abs(p.x - o.x) < o.width / 2 && Math.abs(p.z - o.z) < o.depth / 2 && p.y < o.height,
  );
}

/** Half of the camera's vertical field of view (70 degrees), with a small safety margin. */
const VIEW_HALF_ANGLE = (30 * Math.PI) / 180;
/** Closest the camera may be to the Character's centre and still show the whole body. */
const MIN_BODY_DISTANCE = 1.5;
/** Smallest gap between the camera and the look-at point that still counts as a real camera line. */
const MIN_CAMERA_GAP = 0.05;

/** True when nothing (a wall or an obstacle) blocks the straight line from the camera to `point`. */
function clearLineOfSight(sim: Simulation, from: Vec3, point: Vec3): boolean {
  const to = { x: point.x - from.x, y: point.y - from.y, z: point.z - from.z };
  const length = Math.hypot(to.x, to.y, to.z);
  if (length < 1e-6) return true;
  const direction = { x: to.x / length, y: to.y / length, z: to.z / length };
  return sim.freeDistance(from, direction, length) >= length - 1e-3;
}

/**
 * True when the Character's feet, centre and head are all inside the camera's view, not too close,
 * and not hidden behind a wall or obstacle.
 */
function characterInView(sim: Simulation, cam: ReturnType<typeof placeCamera>): boolean {
  const c = sim.state.position;
  const view = { x: cam.lookAt.x - cam.position.x, y: cam.lookAt.y - cam.position.y, z: cam.lookAt.z - cam.position.z };
  const viewLength = Math.hypot(view.x, view.y, view.z);
  if (viewLength < 1e-6) return false;
  if (Math.hypot(c.x - cam.position.x, c.y - cam.position.y, c.z - cam.position.z) < MIN_BODY_DISTANCE) return false;
  return [-BODY_HEIGHT / 2, 0, BODY_HEIGHT / 2].every((dy) => {
    const to = { x: c.x - cam.position.x, y: c.y + dy - cam.position.y, z: c.z - cam.position.z };
    const cos = (to.x * view.x + to.y * view.y + to.z * view.z) / (Math.hypot(to.x, to.y, to.z) * viewLength);
    const point = { x: c.x, y: c.y + dy, z: c.z };
    return Math.acos(Math.min(1, cos)) <= VIEW_HALF_ANGLE && clearLineOfSight(sim, cam.position, point);
  });
}

/**
 * The camera sits on the line the player chose (yaw and pitch): it may move closer, but its angle
 * stays the same. It must also keep some distance, so a camera collapsed onto the look-at point
 * cannot pass by having no angle at all.
 */
function expectPlayerAngle(cam: ReturnType<typeof placeCamera>, yaw: number, pitch: number, label: string): void {
  const back = { x: cam.position.x - cam.lookAt.x, y: cam.position.y - cam.lookAt.y, z: cam.position.z - cam.lookAt.z };
  const length = Math.hypot(back.x, back.y, back.z);
  expect(length, `distance, ${label}`).toBeGreaterThan(MIN_CAMERA_GAP);
  expect(Math.asin(back.y / length), `pitch, ${label}`).toBeCloseTo(pitch, 3);
  expect(Math.atan2(back.x, back.z), `yaw, ${label}`).toBeCloseTo(Math.atan2(Math.sin(yaw), Math.cos(yaw)), 3);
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

  it("keeps the whole Character in view in open space", async () => {
    const sim = await makeSim();
    expect(characterInView(sim, placeCamera(sim, 0, START_PITCH))).toBe(true);
  });

  it("keeps the player's angle at every edge: it only moves closer, never climbs", async () => {
    for (const yaw of [0, Math.PI / 2, Math.PI, YAW_PLUS_X]) {
      const sim = await makeSim();
      run(sim, 14, input({ back: true, yaw }));
      const cam = placeCamera(sim, yaw, START_PITCH);
      expect(insideStage(cam.position)).toBe(true);
      expectPlayerAngle(cam, yaw, START_PITCH, `yaw ${yaw}`);
    }
  });

  it("keeps the player's angle while the player turns the camera around near an obstacle", async () => {
    // Player's view: walk up to the box, then swing the mouse so the camera sweeps past the box
    // at low, starting and high pitch. The camera may come close, but it never climbs or enters the box.
    const sim = await makeSim();
    run(sim, 3, input({ forward: true }));
    for (const pitch of [-0.15, START_PITCH, 1.0]) {
      for (let yaw = Math.PI / 2; yaw <= (3 * Math.PI) / 2 + 1e-9; yaw += Math.PI / 12) {
        const cam = placeCamera(sim, yaw, pitch);
        expect(insideAnyObstacle(cam.position)).toBe(false);
        expectPlayerAngle(cam, yaw, pitch, `yaw ${yaw.toFixed(2)}, pitch ${pitch}`);
      }
    }
  });

  it("keeps the player's angle while the Character jumps with an obstacle right behind it", async () => {
    const sim = await makeSim();
    run(sim, 3, input({ forward: true }));
    sim.step(input({ jump: true }), FIXED_DT);
    for (let sample = 0; sample < 8; sample++) {
      run(sim, 0.1);
      const cam = placeCamera(sim, Math.PI, START_PITCH);
      expect(insideAnyObstacle(cam.position)).toBe(false);
      expectPlayerAngle(cam, Math.PI, START_PITCH, `${(sample + 1) * 0.1} s after takeoff`);
    }
  });
});
