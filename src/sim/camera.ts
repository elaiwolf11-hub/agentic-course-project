import type { Simulation } from "./simulation";

/** Distance from the look-at point to the third-person camera, in metres. */
export const CAMERA_DISTANCE = 6;
/** The camera looks at this point above the Character's centre, in metres. */
export const LOOK_AT_HEIGHT = 1.2;
/** Gap kept between the camera and any wall or obstacle it would otherwise pass into, in metres. */
export const CAMERA_WALL_MARGIN = 0.3;

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface CameraPlacement {
  readonly position: Vec3;
  readonly lookAt: Vec3;
}

/**
 * Where the third-person camera goes for a camera yaw and pitch (radians). It sits behind and above
 * the Character, and moves closer when a wall or obstacle is in the way, so it never ends up outside
 * the Stage or inside an obstacle and the Character stays in view. `target` is where the Character is
 * drawn (the render loop passes its smoothed position); it defaults to the simulation's position.
 */
export function placeCamera(
  sim: Simulation,
  yaw: number,
  pitch: number,
  target: Vec3 = sim.state.position,
): CameraPlacement {
  const p = target;
  const lookAt = { x: p.x, y: p.y + LOOK_AT_HEIGHT, z: p.z };
  const back = {
    x: Math.sin(yaw) * Math.cos(pitch),
    y: Math.sin(pitch),
    z: Math.cos(yaw) * Math.cos(pitch),
  };
  const free = sim.freeDistance(lookAt, back, CAMERA_DISTANCE + CAMERA_WALL_MARGIN);
  const distance = Math.max(0, Math.min(CAMERA_DISTANCE, free - CAMERA_WALL_MARGIN));
  const position = {
    x: lookAt.x + back.x * distance,
    y: lookAt.y + back.y * distance,
    z: lookAt.z + back.z * distance,
  };
  return { position, lookAt };
}
