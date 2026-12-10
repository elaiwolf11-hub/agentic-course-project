/** The aim is taken each step from where the camera stands for the Character now, not from the last drawn frame. */
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { CameraRig } from "../src/render/cameraRig";
import { LOOK_AT_HEIGHT } from "../src/sim/camera";
import { makeSim } from "./helpers";

describe("CameraRig.aimFrom", () => {
  it("looks through the point above the Character's current position, even when the drawn camera lags behind", async () => {
    const sim = await makeSim();
    const rig = new CameraRig(new THREE.PerspectiveCamera());
    rig.follow(sim, new THREE.Vector3(-2, 1, 0)); // the last frame drew the Character 2 m to the side
    sim.place(0, 0, 0);
    const aim = rig.aimFrom(sim);
    const lookAt = { x: sim.state.position.x, y: sim.state.position.y + LOOK_AT_HEIGHT, z: sim.state.position.z };
    const toLookAt = { x: lookAt.x - aim.origin.x, y: lookAt.y - aim.origin.y, z: lookAt.z - aim.origin.z };
    const t = toLookAt.x * aim.direction.x + toLookAt.y * aim.direction.y + toLookAt.z * aim.direction.z;
    const miss = Math.hypot(toLookAt.x - aim.direction.x * t, toLookAt.y - aim.direction.y * t, toLookAt.z - aim.direction.z * t);
    expect(miss).toBeLessThan(1e-6);
    expect(Math.hypot(aim.direction.x, aim.direction.y, aim.direction.z)).toBeCloseTo(1, 9);
  });
});
