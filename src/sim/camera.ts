import type { Simulation } from "./simulation";

/** Distance from the look-at point to the third-person camera, in metres. */
export const CAMERA_DISTANCE = 6;
/** The camera looks at this point above the Character's centre, in metres. */
export const LOOK_AT_HEIGHT = 1.2;

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface CameraPlacement {
  readonly position: Vec3;
  readonly lookAt: Vec3;
}

/** Where the third-person camera goes for a camera yaw and pitch (radians). */
export function placeCamera(sim: Simulation, yaw: number, pitch: number): CameraPlacement {
  const p = sim.state.position;
  const lookAt = { x: p.x, y: p.y + LOOK_AT_HEIGHT, z: p.z };
  const horizontal = Math.cos(pitch) * CAMERA_DISTANCE;
  const position = {
    x: lookAt.x + Math.sin(yaw) * horizontal,
    y: lookAt.y + Math.sin(pitch) * CAMERA_DISTANCE,
    z: lookAt.z + Math.cos(yaw) * horizontal,
  };
  return { position, lookAt };
}
