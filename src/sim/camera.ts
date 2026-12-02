import { BODY_HEIGHT } from "./config";
import type { Simulation } from "./simulation";

/** Distance from the look-at point to the third-person camera, in metres. */
export const CAMERA_DISTANCE = 6;
/** The camera looks at this point above the Character's centre, in metres. */
export const LOOK_AT_HEIGHT = 1.2;
/** Gap kept between the camera and any wall or obstacle it would otherwise pass into, in metres. */
export const CAMERA_WALL_MARGIN = 0.3;
/**
 * When the space behind is shorter than this, or something blocks the view of the body, the camera
 * climbs higher to keep the whole Character in view.
 */
export const MIN_VIEW_DISTANCE = 3;
/** Highest the camera may climb (radians above level); close to looking straight down. */
const MAX_CLIMB_PITCH = 1.5;
const CLIMB_STEP = 0.05;
/** How far short of a body point a hit may be and still count as a clear view, in metres. */
const LINE_OF_SIGHT_TOLERANCE = 1e-3;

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

function offset(from: Vec3, direction: Vec3, distance: number): Vec3 {
  return { x: from.x + direction.x * distance, y: from.y + direction.y * distance, z: from.z + direction.z * distance };
}

/** True when nothing blocks the straight line from `from` to `to`. */
function hasLineOfSight(sim: Simulation, from: Vec3, to: Vec3): boolean {
  const delta = { x: to.x - from.x, y: to.y - from.y, z: to.z - from.z };
  const length = Math.hypot(delta.x, delta.y, delta.z);
  if (length < 1e-6) return true;
  const direction = { x: delta.x / length, y: delta.y / length, z: delta.z / length };
  return sim.freeDistance(from, direction, length) >= length - LINE_OF_SIGHT_TOLERANCE;
}

/** True when the camera at `position` can see the Character's feet, centre and head. */
function seesWholeBody(sim: Simulation, position: Vec3, target: Vec3): boolean {
  return [-BODY_HEIGHT / 2, 0, BODY_HEIGHT / 2].every((dy) =>
    hasLineOfSight(sim, position, { x: target.x, y: target.y + dy, z: target.z }),
  );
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
  // Climb from the player's pitch to the lowest one with enough room behind and a clear view of
  // the whole body. If none has both, prefer a clear view, then the most room.
  let best = { position: lookAt, sees: false, distance: -1 };
  for (let p = pitch; p <= MAX_CLIMB_PITCH + 1e-9; p += CLIMB_STEP) {
    const back = backDirection(yaw, Math.min(p, MAX_CLIMB_PITCH));
    const distance = clearDistance(sim, lookAt, back);
    const position = offset(lookAt, back, distance);
    const sees = seesWholeBody(sim, position, target);
    if (sees && distance >= MIN_VIEW_DISTANCE) return { position, lookAt };
    const better = sees !== best.sees ? sees : distance > best.distance;
    if (better) best = { position, sees, distance };
  }
  return { position: best.position, lookAt };
}
