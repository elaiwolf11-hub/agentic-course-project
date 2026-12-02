import type { Simulation } from "./simulation";

/** Distance from the look-at point to the third-person camera, in metres. */
export const CAMERA_DISTANCE = 6;
/** The camera looks at this point above the Character's centre, in metres. */
export const LOOK_AT_HEIGHT = 1.2;
/** Gap kept between the camera and any wall or obstacle it would otherwise pass into, in metres. */
export const CAMERA_WALL_MARGIN = 0.3;
/** When the space behind is shorter than this, the camera climbs higher to keep the whole body in view. */
export const MIN_VIEW_DISTANCE = 3;
/** Highest the camera may climb (radians above level); close to looking straight down. */
const MAX_CLIMB_PITCH = 1.5;
const CLIMB_STEP = 0.05;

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
function backDirection(yaw: number, pitch: number): Vec3 {
  return { x: Math.sin(yaw) * Math.cos(pitch), y: Math.sin(pitch), z: Math.cos(yaw) * Math.cos(pitch) };
}

function clearDistance(sim: Simulation, lookAt: Vec3, back: Vec3): number {
  const free = sim.freeDistance(lookAt, back, CAMERA_DISTANCE + CAMERA_WALL_MARGIN);
  return Math.max(0, Math.min(CAMERA_DISTANCE, free - CAMERA_WALL_MARGIN));
}

/**
 * Where the third-person camera goes for a camera yaw and pitch (radians). It sits behind and above
 * the Character and moves closer when a wall or obstacle is in the way, so it never ends up outside
 * the Stage or inside an obstacle. When the space behind is too short to show the whole body, it
 * climbs higher and looks down instead. `target` is where the Character is drawn (the render loop
 * passes its smoothed position); it defaults to the simulation's position.
 */
export function placeCamera(
  sim: Simulation,
  yaw: number,
  pitch: number,
  target: Vec3 = sim.state.position,
): CameraPlacement {
  const lookAt = { x: target.x, y: target.y + LOOK_AT_HEIGHT, z: target.z };
  let best = { back: backDirection(yaw, pitch), distance: -1 };
  for (let p = pitch; p <= MAX_CLIMB_PITCH + 1e-9; p += CLIMB_STEP) {
    const back = backDirection(yaw, Math.min(p, MAX_CLIMB_PITCH));
    const distance = clearDistance(sim, lookAt, back);
    if (distance > best.distance) best = { back, distance };
    if (distance >= MIN_VIEW_DISTANCE) break;
  }
  const { back, distance } = best;
  const position = {
    x: lookAt.x + back.x * distance,
    y: lookAt.y + back.y * distance,
    z: lookAt.z + back.z * distance,
  };
  return { position, lookAt };
}
