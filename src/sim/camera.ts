import type { Simulation } from "./simulation";

/** Distance from the look-at point to the third-person camera, in metres. */
export const CAMERA_DISTANCE = 6;
/** The camera looks at this point above the Character's centre, in metres. */
export const LOOK_AT_HEIGHT = 1.2;
/** Gap kept between the camera and any wall or obstacle it would otherwise pass into, in metres. */
export const CAMERA_WALL_MARGIN = 0.3;
/**
 * The camera's pitch limits (radians). A positive pitch puts the camera above the look-at point, looking down;
 * the lowest pitch puts it below, looking up at the sky (spec 007a-4 reading 1: "the camera's own limits").
 * Spec 007c v5 ruling V1 (Tuning): it looks up about 60 degrees, so the feet beam can fly steeply up. The ground
 * then stops the camera the way a wall does: it comes closer behind the Character.
 */
export const CAMERA_MIN_PITCH = -1.05;
export const CAMERA_MAX_PITCH = 1.3;

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface CameraPlacement {
  readonly position: Vec3;
  readonly lookAt: Vec3;
}

/** Unit direction from the look-at point back towards the camera for a yaw and pitch (radians). */
function backDirection(yaw: number, pitch: number): Vec3 {
  return { x: Math.sin(yaw) * Math.cos(pitch), y: Math.sin(pitch), z: Math.cos(yaw) * Math.cos(pitch) };
}

function clearDistance(sim: Simulation, lookAt: Vec3, back: Vec3): number {
  const free = sim.freeDistance(lookAt, back, CAMERA_DISTANCE + CAMERA_WALL_MARGIN);
  return Math.max(0, Math.min(CAMERA_DISTANCE, free - CAMERA_WALL_MARGIN));
}

function offset(from: Vec3, direction: Vec3, distance: number): Vec3 {
  return { x: from.x + direction.x * distance, y: from.y + direction.y * distance, z: from.z + direction.z * distance };
}

/**
 * Where the third-person camera goes for a camera yaw and pitch (radians). It sits behind and above
 * the Character and moves closer when a wall or obstacle is in the way, so it never ends up outside
 * the Stage or inside an obstacle. It keeps the player's angle and never climbs on its own, so an
 * obstacle may hide the Character (spec 001 v7). `target` is where the Character is drawn (the render
 * loop passes its smoothed position); it defaults to the simulation's position.
 */
export function placeCamera(
  sim: Simulation,
  yaw: number,
  pitch: number,
  target: Vec3 = sim.state.position,
): CameraPlacement {
  const lookAt = { x: target.x, y: target.y + LOOK_AT_HEIGHT, z: target.z };
  const back = backDirection(yaw, pitch);
  return { position: offset(lookAt, back, clearDistance(sim, lookAt, back)), lookAt };
}
